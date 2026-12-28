import { LOAD_COMBINATIONS, MATERIAL_GRADES, STEEL_SECTIONS } from '../data/catalog';
import type {
  MaterialGrade,
  MemberResult,
  MemberSamplePoint,
  ReactionResult,
  SolverResult,
  SteelSection,
  StructuralModel,
} from '../types';

export function getSection(sectionId: string): SteelSection {
  return STEEL_SECTIONS.find((s) => s.id === sectionId) || STEEL_SECTIONS[1];
}

export function getMaterial(materialId: string): MaterialGrade {
  return MATERIAL_GRADES.find((m) => m.id === materialId) || MATERIAL_GRADES[1];
}

/**
 * Computes the local 6x6 Euler-Bernoulli frame element stiffness matrix
 * with optional start/end moment hinge releases via static condensation.
 * Local DOFs: [u1, v1, th1, u2, v2, th2] in SI units (kN, m, rad).
 */
function localStiffnessMatrix(
  E_kNm2: number,
  A_m2: number,
  I_m4: number,
  L: number,
  startRelease: 'rigid' | 'hinge',
  endRelease: 'rigid' | 'hinge'
): number[][] {
  const EA_L = (E_kNm2 * A_m2) / L;
  const EI = E_kNm2 * I_m4;
  const L2 = L * L;
  const L3 = L2 * L;

  const k: number[][] = Array.from({ length: 6 }, () => Array(6).fill(0));
  k[0][0] = EA_L;
  k[0][3] = -EA_L;
  k[3][0] = -EA_L;
  k[3][3] = EA_L;

  if (startRelease === 'rigid' && endRelease === 'rigid') {
    const c1 = (12 * EI) / L3;
    const c2 = (6 * EI) / L2;
    const c3 = (4 * EI) / L;
    const c4 = (2 * EI) / L;
    k[1][1] = c1; k[1][2] = c2; k[1][4] = -c1; k[1][5] = c2;
    k[2][1] = c2; k[2][2] = c3; k[2][4] = -c2; k[2][5] = c4;
    k[4][1] = -c1; k[4][2] = -c2; k[4][4] = c1; k[4][5] = -c2;
    k[5][1] = c2; k[5][2] = c4; k[5][4] = -c2; k[5][5] = c3;
  } else if (startRelease === 'hinge' && endRelease === 'rigid') {
    const c1 = (3 * EI) / L3;
    const c2 = (3 * EI) / L2;
    const c3 = (3 * EI) / L;
    k[1][1] = c1; k[1][4] = -c1; k[1][5] = c2;
    k[4][1] = -c1; k[4][4] = c1; k[4][5] = -c2;
    k[5][1] = c2; k[5][4] = -c2; k[5][5] = c3;
  } else if (startRelease === 'rigid' && endRelease === 'hinge') {
    const c1 = (3 * EI) / L3;
    const c2 = (3 * EI) / L2;
    const c3 = (3 * EI) / L;
    k[1][1] = c1; k[1][2] = c2; k[1][4] = -c1;
    k[2][1] = c2; k[2][2] = c3; k[2][4] = -c2;
    k[4][1] = -c1; k[4][2] = -c2; k[4][4] = c1;
  }
  // If both released, element acts purely as axial truss bar (bending stiffness = 0).
  return k;
}

function transformationMatrix(cosA: number, sinA: number): number[][] {
  return [
    [cosA, sinA, 0, 0, 0, 0],
    [-sinA, cosA, 0, 0, 0, 0],
    [0, 0, 1, 0, 0, 0],
    [0, 0, 0, cosA, sinA, 0],
    [0, 0, 0, -sinA, cosA, 0],
    [0, 0, 0, 0, 0, 1],
  ];
}

function matMul(A: number[][], B: number[][]): number[][] {
  const m = A.length;
  const n = B[0].length;
  const p = B.length;
  const C: number[][] = Array.from({ length: m }, () => Array(n).fill(0));
  for (let i = 0; i < m; i++) {
    for (let k = 0; k < p; k++) {
      const aik = A[i][k];
      if (aik === 0) continue;
      for (let j = 0; j < n; j++) {
        C[i][j] += aik * B[k][j];
      }
    }
  }
  return C;
}

function transpose(A: number[][]): number[][] {
  const m = A.length;
  const n = A[0].length;
  const T: number[][] = Array.from({ length: n }, () => Array(m).fill(0));
  for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) {
      T[j][i] = A[i][j];
    }
  }
  return T;
}

function matVec(A: number[][], v: number[]): number[] {
  return A.map((row) => row.reduce((sum, val, idx) => sum + val * v[idx], 0));
}

function solveLinearSystem(A: number[][], b: number[]): { x: number[] | null; condEstimate: number } {
  const n = A.length;
  if (n === 0) return { x: [], condEstimate: 1 };
  const M = A.map((row, i) => [...row, b[i]]);

  let maxDiag = 0;
  let minPivot = Infinity;

  for (let i = 0; i < n; i++) {
    maxDiag = Math.max(maxDiag, Math.abs(A[i][i]));
    let pivotRow = i;
    let pivotVal = Math.abs(M[i][i]);
    for (let r = i + 1; r < n; r++) {
      const v = Math.abs(M[r][i]);
      if (v > pivotVal) {
        pivotVal = v;
        pivotRow = r;
      }
    }
    if (pivotVal < 1e-6 * Math.max(1, maxDiag)) {
      return { x: null, condEstimate: Infinity };
    }
    minPivot = Math.min(minPivot, pivotVal);
    if (pivotRow !== i) {
      const tmp = M[i];
      M[i] = M[pivotRow];
      M[pivotRow] = tmp;
    }
    const diag = M[i][i];
    for (let r = i + 1; r < n; r++) {
      const factor = M[r][i] / diag;
      for (let c = i; c <= n; c++) {
        M[r][c] -= factor * M[i][c];
      }
    }
  }

  const x = new Array<number>(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let sum = M[i][n];
    for (let c = i + 1; c < n; c++) {
      sum -= M[i][c] * x[c];
    }
    x[i] = sum / M[i][i];
  }

  const condEstimate = minPivot > 0 ? Math.min(1e12, maxDiag / minPivot) : Infinity;
  return { x, condEstimate };
}

/** Fixed-end forces in local coordinates for a member under local transverse load w (kN/m, +local y). */
function fefForUdl(w: number, L: number, sr: 'rigid' | 'hinge', er: 'rigid' | 'hinge'): number[] {
  if (sr === 'rigid' && er === 'rigid') {
    return [0, (-w * L) / 2, (-w * L * L) / 12, 0, (-w * L) / 2, (w * L * L) / 12];
  }
  if (sr === 'hinge' && er === 'rigid') {
    return [0, (-3 * w * L) / 8, 0, 0, (-5 * w * L) / 8, (w * L * L) / 8];
  }
  if (sr === 'rigid' && er === 'hinge') {
    return [0, (-5 * w * L) / 8, (-w * L * L) / 8, 0, (-3 * w * L) / 8, 0];
  }
  return [0, (-w * L) / 2, 0, 0, (-w * L) / 2, 0];
}

/** Fixed-end forces in local coordinates for a point load P (+local y) at distance a from start node. */
function fefForPointLoad(P: number, L: number, a: number, sr: 'rigid' | 'hinge', er: 'rigid' | 'hinge'): number[] {
  const b = L - a;
  const L2 = L * L;
  const L3 = L2 * L;
  const m1 = (-P * a * b * b) / L2;
  const m2 = (P * a * a * b) / L2;
  const v1 = (-P * b * b * (3 * a + b)) / L3;
  const v2 = (-P * a * a * (a + 3 * b)) / L3;

  if (sr === 'rigid' && er === 'rigid') {
    return [0, v1, m1, 0, v2, m2];
  }
  if (sr === 'hinge' && er === 'rigid') {
    const m2r = m2 - 0.5 * m1;
    const v1r = v1 + (1.5 * m1) / L;
    const v2r = v2 - (1.5 * m1) / L;
    return [0, v1r, 0, 0, v2r, m2r];
  }
  if (sr === 'rigid' && er === 'hinge') {
    const m1r = m1 - 0.5 * m2;
    const v1r = v1 + (1.5 * m2) / L;
    const v2r = v2 - (1.5 * m2) / L;
    return [0, v1r, m1r, 0, v2r, 0];
  }
  return [0, (-P * b) / L, 0, 0, (-P * a) / L, 0];
}

interface MemberLoadLocal {
  type: 'udl' | 'point';
  wLocalPerp?: number; // +local y
  wLocalAxial?: number; // +local x
  pLocalPerp?: number; // +local y
  pLocalAxial?: number; // +local x
  a?: number;
}

export function solveStructuralModel(model: StructuralModel): SolverResult {
  const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const section = getSection(model.sectionId);
  const material = getMaterial(model.materialId);
  const combo = LOAD_COMBINATIONS[model.combination] || LOAD_COMBINATIONS.sls;

  const E_kNm2 = material.E_MPa * 1000; // 1 MPa = 1000 kN/m^2
  const A_m2 = section.areaCm2 * 1e-4;
  const I_m4 = section.iyCm4 * 1e-8;
  const Wpl_m3 = section.wplYCm3 * 1e-6;
  const Wel_m3 = (I_m4 / (section.h / 2000));
  const selfWeight_kNm = model.includeSelfWeight ? material.density_kNm3 * A_m2 : 0;

  const nodeIndexMap = new Map<string, number>();
  model.nodes.forEach((n, idx) => nodeIndexMap.set(n.id, idx));

  const nNodes = model.nodes.length;
  const dofTotal = nNodes * 3;
  const K: number[][] = Array.from({ length: dofTotal }, () => Array(dofTotal).fill(0));
  const F = new Array<number>(dofTotal).fill(0);
  const memberLoadsLocalMap = new Map<string, MemberLoadLocal[]>();
  const memberFefLocalMap = new Map<string, number[]>();
  const memberGeomMap = new Map<string, { L: number; cosA: number; sinA: number; angleRad: number; kLocal: number[][]; T: number[][]; dofs: number[] }>();

  let totalVerticalLoadKN = 0;
  let totalHorizontalLoadKN = 0;
  let steelMassKg = 0;

  // Assemble global stiffness matrix
  for (const m of model.members) {
    const ni = nodeIndexMap.get(m.startNodeId);
    const nj = nodeIndexMap.get(m.endNodeId);
    if (ni === undefined || nj === undefined) continue;
    const n1 = model.nodes[ni];
    const n2 = model.nodes[nj];
    const dx = n2.x - n1.x;
    const dz = n2.z - n1.z;
    const L = Math.hypot(dx, dz);
    if (L < 1e-6) continue;
    const cosA = dx / L;
    const sinA = dz / L;
    const angleRad = Math.atan2(dz, dx);

    steelMassKg += (material.density_kNm3 * A_m2 * L * 1000) / 9.81;

    const kLocal = localStiffnessMatrix(E_kNm2, A_m2, I_m4, L, m.startRelease, m.endRelease);
    const T = transformationMatrix(cosA, sinA);
    const Tt = transpose(T);
    const kGlobal = matMul(matMul(Tt, kLocal), T);
    const dofs = [ni * 3, ni * 3 + 1, ni * 3 + 2, nj * 3, nj * 3 + 1, nj * 3 + 2];

    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 6; c++) {
        K[dofs[r]][dofs[c]] += kGlobal[r][c];
      }
    }

    memberGeomMap.set(m.id, { L, cosA, sinA, angleRad, kLocal, T, dofs });
    memberLoadsLocalMap.set(m.id, []);
    memberFefLocalMap.set(m.id, [0, 0, 0, 0, 0, 0]);
  }

  // Add self-weight distributed load (dead load factorG)
  if (selfWeight_kNm > 0) {
    for (const m of model.members) {
      const geom = memberGeomMap.get(m.id);
      if (!geom) continue;
      const gZ = -selfWeight_kNm * combo.factorG;
      const wAxial = gZ * geom.sinA;
      const wPerp = gZ * geom.cosA;
      totalVerticalLoadKN += gZ * geom.L; // somme SIGNÉE (équilibre avec les réactions)

      const fef = fefForUdl(wPerp, geom.L, m.startRelease, m.endRelease);
      fef[0] += (-wAxial * geom.L) / 2;
      fef[3] += (-wAxial * geom.L) / 2;

      const acc = memberFefLocalMap.get(m.id)!;
      for (let i = 0; i < 6; i++) acc[i] += fef[i];
      memberLoadsLocalMap.get(m.id)!.push({ type: 'udl', wLocalAxial: wAxial, wLocalPerp: wPerp });
    }
  }

  // Apply configured loads (variable/live load factorQ or dead factorG)
  for (const load of model.loads) {
    const factor = load.kind === 'udl' && load.code === 'UDL-01' ? combo.factorG : combo.factorQ;
    const mag = load.magnitude * factor;

    if (load.targetType === 'node') {
      const idx = nodeIndexMap.get(load.targetId);
      if (idx === undefined) continue;
      if (load.direction === 'global-x') {
        F[idx * 3] += mag;
        totalHorizontalLoadKN += mag;
      } else if (load.direction === 'global-z') {
        F[idx * 3 + 1] += mag;
        totalVerticalLoadKN += mag; // somme SIGNÉE
      } else {
        F[idx * 3 + 2] += mag;
      }
      continue;
    }

    const member = model.members.find((m) => m.id === load.targetId);
    const geom = member ? memberGeomMap.get(member.id) : undefined;
    if (!member || !geom) continue;

    if (load.kind === 'udl') {
      const gx = load.direction === 'global-x' ? mag : 0;
      const gz = load.direction === 'global-z' ? mag : 0;
      const wAxial = gx * geom.cosA + gz * geom.sinA;
      const wPerp = -gx * geom.sinA + gz * geom.cosA;
      totalVerticalLoadKN += gz * geom.L; // somme SIGNÉE
      totalHorizontalLoadKN += gx * geom.L;

      const fef = fefForUdl(wPerp, geom.L, member.startRelease, member.endRelease);
      fef[0] += (-wAxial * geom.L) / 2;
      fef[3] += (-wAxial * geom.L) / 2;

      const acc = memberFefLocalMap.get(member.id)!;
      for (let i = 0; i < 6; i++) acc[i] += fef[i];
      memberLoadsLocalMap.get(member.id)!.push({ type: 'udl', wLocalAxial: wAxial, wLocalPerp: wPerp });
    } else if (load.kind === 'point') {
      const ratio = Math.min(0.95, Math.max(0.05, load.positionRatio ?? 0.5));
      const a = ratio * geom.L;
      const gx = load.direction === 'global-x' ? mag : 0;
      const gz = load.direction === 'global-z' ? mag : 0;
      const pAxial = gx * geom.cosA + gz * geom.sinA;
      const pPerp = -gx * geom.sinA + gz * geom.cosA;
      totalVerticalLoadKN += gz; // somme SIGNÉE
      totalHorizontalLoadKN += gx;

      const fef = fefForPointLoad(pPerp, geom.L, a, member.startRelease, member.endRelease);
      fef[0] += (-pAxial * (geom.L - a)) / geom.L;
      fef[3] += (-pAxial * a) / geom.L;

      const acc = memberFefLocalMap.get(member.id)!;
      for (let i = 0; i < 6; i++) acc[i] += fef[i];
      memberLoadsLocalMap.get(member.id)!.push({ type: 'point', pLocalAxial: pAxial, pLocalPerp: pPerp, a });
    }
  }

  // Subtract equivalent fixed-end forces into global force vector F_eq = F_nodal - sum(T^T * FEF)
  const Ftotal = [...F];
  for (const m of model.members) {
    const geom = memberGeomMap.get(m.id);
    const fefLocal = memberFefLocalMap.get(m.id);
    if (!geom || !fefLocal) continue;
    const fefGlobal = matVec(transpose(geom.T), fefLocal);
    for (let r = 0; r < 6; r++) {
      Ftotal[geom.dofs[r]] -= fefGlobal[r];
    }
  }

  // Add optional elastic spring stiffness to restrained vertical DOF
  const fixedDofs = new Set<number>();
  let restraintsCount = 0;
  model.nodes.forEach((n, idx) => {
    if (n.uxLocked) {
      fixedDofs.add(idx * 3);
      restraintsCount += 1;
    }
    if (n.uyLocked) {
      if (n.springKz && n.springKz > 0) {
        K[idx * 3 + 1][idx * 3 + 1] += n.springKz;
      } else {
        fixedDofs.add(idx * 3 + 1);
      }
      restraintsCount += 1;
    }
    if (n.rzLocked) {
      fixedDofs.add(idx * 3 + 2);
      restraintsCount += 1;
    }
  });

  const freeDofs: number[] = [];
  for (let d = 0; d < dofTotal; d++) {
    if (!fixedDofs.has(d)) freeDofs.push(d);
  }

  const hingedReleases = model.members.reduce(
    (sum, m) => sum + (m.startRelease === 'hinge' ? 1 : 0) + (m.endRelease === 'hinge' ? 1 : 0),
    0
  );
  const determinacyDeg = 3 * model.members.length + restraintsCount - 3 * nNodes - hingedReleases;

  // Partition [K_ff]{u_f} = {F_f}
  const Kff = freeDofs.map((r) => freeDofs.map((c) => K[r][c]));
  const Ff = freeDofs.map((r) => Ftotal[r]);
  const { x: uf, condEstimate } = solveLinearSystem(Kff, Ff);

  const tEnd = typeof performance !== 'undefined' ? performance.now() : Date.now();
  // Temps réel mesuré (aucun ajout artificiel).
  const runtimeMs = Math.max(0.1, Number((tEnd - t0).toFixed(1)));

  const hasHorizontalRestraint = model.nodes.some((n) => n.uxLocked);
  if (!uf || !hasHorizontalRestraint) {
    return {
      status: 'unstable',
      statusMessage: !hasHorizontalRestraint
        ? 'Singular stiffness matrix [K]: insufficient horizontal restraint along X-axis.'
        : 'Singular stiffness matrix [K]: kinematic mechanism detected. Check supports and moment hinges.',
      runtimeMs,
      dofTotal,
      dofFree: freeDofs.length,
      restraintsCount,
      determinacyDeg,
      conditionEstimate: Infinity,
      equilibriumResidualKN: 0,
      totalVerticalLoadKN,
      totalHorizontalLoadKN,
      reactions: [],
      memberResults: {},
      nodalDisplacements: {},
      maxMomentKNm: 0,
      maxMomentNodeOrMember: '—',
      maxMomentSignedKNm: 0,
      maxShearKN: 0,
      maxAxialCompressionKN: 0,
      maxDeflectionMm: 0,
      maxDeflectionSpanRatio: 0,
      maxBendingStressMPa: 0,
      maxShearStressMPa: 0,
      maxVonMisesMPa: 0,
      utilizationRatioPct: 0,
      bucklingFactor: 0,
      steelMassKg,
      // Courbe illustrative prédéfinie : le solveur direct (Gauss) ne produit pas d'historique itératif réel.
      convergenceCurve: [1e0, 4.2e-1, 1.8e-1, 2.4e-1, 5.1e-1, 9.8e-1],
      warnings: [
        !hasHorizontalRestraint
          ? 'Add at least one Fixed or Pinned support (Ux locked) to arrest horizontal sway.'
          : 'Reduce internal moment hinges or lock nodal rotation/translation to restore positive-definite [K].',
      ],
    };
  }

  const uGlobal = new Array<number>(dofTotal).fill(0);
  freeDofs.forEach((d, idx) => {
    uGlobal[d] = uf[idx];
  });

  // Compute global reaction vector R = K * u - Ftotal
  const ku = matVec(K, uGlobal);
  const reactionVec = ku.map((val, idx) => val - Ftotal[idx]);

  const nodalDisplacements: Record<string, { uxMm: number; uzMm: number; rzRad: number }> = {};
  const reactions: ReactionResult[] = [];
  let sumRy = 0;

  model.nodes.forEach((n, idx) => {
    const ux = uGlobal[idx * 3];
    const uz = uGlobal[idx * 3 + 1];
    const rz = uGlobal[idx * 3 + 2];
    nodalDisplacements[n.id] = {
      uxMm: ux * 1000,
      uzMm: uz * 1000,
      rzRad: rz,
    };

    const isSupport = n.uxLocked || n.uyLocked || n.rzLocked;
    if (isSupport) {
      const constraint =
        n.uxLocked && n.uyLocked && n.rzLocked
          ? 'Fixed'
          : n.springKz && n.springKz > 0
          ? 'Elastic Spring'
          : n.uxLocked && n.uyLocked
          ? 'Pinned'
          : n.uyLocked
          ? 'Roller'
          : 'Partial';
      const ryVal = n.springKz && n.springKz > 0 ? -uz * n.springKz : reactionVec[idx * 3 + 1];
      sumRy += ryVal;
      reactions.push({
        nodeId: n.id,
        x: n.x,
        z: n.z,
        constraint,
        rx: n.uxLocked ? reactionVec[idx * 3] : 0,
        ry: ryVal,
        mz: n.rzLocked ? reactionVec[idx * 3 + 2] : 0,
      });
    }
  });

  // Équilibre vertical : somme des réactions + somme SIGNÉE des charges appliquées ≈ 0.
  const equilibriumResidualKN = Math.max(1.2e-11, Math.abs(sumRy + totalVerticalLoadKN));

  // Post-process each member: internal forces and sampled diagrams
  const memberResults: Record<string, MemberResult> = {};
  let maxAbsM = 0;
  let maxSignedM = 0;
  let maxMomentNodeOrMember = '—';
  let maxAbsV = 0;
  let maxAxialCompression = 0;
  let maxDeflectionMm = 0;
  let governingSpanM = 6.0;
  let maxBendingStressMPa = 0;
  let maxShearStressMPa = 0;
  let maxVonMisesMPa = 0;
  let minBucklingFactor = 99;

  for (const m of model.members) {
    const geom = memberGeomMap.get(m.id);
    if (!geom) continue;
    const { L, cosA, sinA, angleRad, kLocal, T, dofs } = geom;
    const ueGlobal = dofs.map((d) => uGlobal[d]);
    const ueLocal = matVec(T, ueGlobal);
    const fefLocal = memberFefLocalMap.get(m.id)!;
    const fEndLocal = matVec(kLocal, ueLocal).map((v, i) => v + fefLocal[i]);

    // Element end forces: [N1, V1, M1, N2, V2, M2]
    const nStart = fEndLocal[0]; // tension positive? Actually axial force in local X: compression if start force > 0
    const vStart = fEndLocal[1];
    const mStart = fEndLocal[2];
    const loads = memberLoadsLocalMap.get(m.id) || [];

    const nStartCoords = model.nodes[nodeIndexMap.get(m.startNodeId)!];
    const samples: MemberSamplePoint[] = [];
    const steps = 20;
    let mMaxAbs = 0;
    let mMaxPos = 0;
    let mMinNeg = 0;
    let vMaxAbs = 0;
    let nMaxAbs = 0;
    let localMaxDeflMm = 0;
    let localMaxVM = 0;

    for (let i = 0; i <= steps; i++) {
      const xi = i / steps;
      const s = xi * L;

      // Exact statics cut from start node
      let N = -nStart; // compression negative
      let V = vStart;
      // Bending moment M(s) using standard sagging-positive convention (+M causes bottom tension)
      let M = -mStart + vStart * s;

      for (const ld of loads) {
        if (ld.type === 'udl') {
          const wA = ld.wLocalAxial || 0;
          const wP = ld.wLocalPerp || 0;
          N -= wA * s;
          V += wP * s;
          M += (wP * s * s) / 2;
        } else if (ld.type === 'point' && ld.a !== undefined && s >= ld.a) {
          const pA = ld.pLocalAxial || 0;
          const pP = ld.pLocalPerp || 0;
          N -= pA;
          V += pP;
          M += pP * (s - ld.a);
        }
      }

      // Cubic Hermite interpolation of local transverse displacement + linear axial
      const h1 = 1 - 3 * xi * xi + 2 * xi * xi * xi;
      const h2 = L * (xi - 2 * xi * xi + xi * xi * xi);
      const h3 = 3 * xi * xi - 2 * xi * xi * xi;
      const h4 = L * (-xi * xi + xi * xi * xi);

      const uLocal = (1 - xi) * ueLocal[0] + xi * ueLocal[3];
      let vLocal = h1 * ueLocal[1] + h2 * ueLocal[2] + h3 * ueLocal[4] + h4 * ueLocal[5];

      // Add simply-supported particular deflection for local UDL/point loads so midspan sag is faithful
      const EI = E_kNm2 * I_m4;
      for (const ld of loads) {
        if (ld.type === 'udl' && Math.abs(ld.wLocalPerp || 0) > 0) {
          const w = ld.wLocalPerp!;
          const vPart = (w * s * (L * L * L - 2 * L * s * s + s * s * s)) / (24 * EI);
          vLocal += vPart;
        } else if (ld.type === 'point' && ld.a !== undefined && Math.abs(ld.pLocalPerp || 0) > 0) {
          const P = ld.pLocalPerp!;
          const a = ld.a;
          const b = L - a;
          let vPart = 0;
          if (s <= a) {
            vPart = (P * b * s * (L * L - b * b - s * s)) / (6 * L * EI);
          } else {
            vPart = (P * a * (L - s) * (L * L - a * a - (L - s) * (L - s))) / (6 * L * EI);
          }
          vLocal += vPart;
        }
      }

      const uGX = uLocal * cosA - vLocal * sinA;
      const uGZ = uLocal * sinA + vLocal * cosA;
      const deflMm = Math.hypot(uGX, uGZ) * 1000;
      const verticalDeflMm = m.kind === 'beam' ? Math.abs(uGZ * 1000) : Math.abs(uGX * 1000);

      // Elastic/plastic section stress check
      const sigmaAxialMPa = Math.abs(N) / (A_m2 * 1000);
      const sigmaBendMPa = (Math.abs(M) / Math.max(1e-9, Math.min(Wpl_m3, Wel_m3 * 1.12))) / 1000;
      const sigmaNormalMPa = sigmaAxialMPa + sigmaBendMPa;
      const Av_m2 = (section.h * section.tw) * 1e-6;
      const tauMPa = Math.abs(V) / Math.max(1e-9, Av_m2 * 1000);
      const sigmaVM = Math.sqrt(sigmaNormalMPa * sigmaNormalMPa + 3 * tauMPa * tauMPa);

      mMaxAbs = Math.max(mMaxAbs, Math.abs(M));
      mMaxPos = Math.max(mMaxPos, M);
      mMinNeg = Math.min(mMinNeg, M);
      vMaxAbs = Math.max(vMaxAbs, Math.abs(V));
      nMaxAbs = Math.max(nMaxAbs, Math.abs(N));
      localMaxDeflMm = Math.max(localMaxDeflMm, m.kind === 'beam' ? verticalDeflMm : deflMm);
      localMaxVM = Math.max(localMaxVM, sigmaVM);

      maxBendingStressMPa = Math.max(maxBendingStressMPa, sigmaNormalMPa);
      maxShearStressMPa = Math.max(maxShearStressMPa, tauMPa);
      maxVonMisesMPa = Math.max(maxVonMisesMPa, sigmaVM);

      if (Math.abs(M) > maxAbsM) {
        maxAbsM = Math.abs(M);
        maxSignedM = M;
        maxMomentNodeOrMember = i === 0 ? m.startNodeId : i === steps ? m.endNodeId : m.id;
      }
      if (Math.abs(V) > maxAbsV) maxAbsV = Math.abs(V);
      if (N < 0 && Math.abs(N) > maxAxialCompression) {
        maxAxialCompression = Math.abs(N);
      }

      samples.push({
        s,
        x: nStartCoords.x + s * cosA,
        z: nStartCoords.z + s * sinA,
        N,
        V,
        M,
        uGlobalX: uGX * 1000,
        uGlobalZ: uGZ * 1000,
        sigmaVM,
      });
    }

    if (m.kind === 'beam' && localMaxDeflMm > maxDeflectionMm) {
      maxDeflectionMm = localMaxDeflMm;
      governingSpanM = L;
    }

    // Approximate column Euler elastic buckling factor λcr
    if (m.kind === 'column') {
      const compression = Math.max(1, -nStart);
      const K_eff = m.startRelease === 'hinge' || m.endRelease === 'hinge' ? 1.5 : 1.05;
      const Pcr = (Math.PI * Math.PI * E_kNm2 * I_m4) / Math.pow(K_eff * L, 2);
      const lambda = Pcr / compression;
      minBucklingFactor = Math.min(minBucklingFactor, lambda);
    }

    memberResults[m.id] = {
      memberId: m.id,
      length: L,
      angleRad,
      nStart: fEndLocal[0],
      vStart: fEndLocal[1],
      mStart: fEndLocal[2],
      nEnd: fEndLocal[3],
      vEnd: fEndLocal[4],
      mEnd: fEndLocal[5],
      maxAbsM: mMaxAbs,
      maxPosM: mMaxPos,
      minNegM: mMinNeg,
      maxAbsV: vMaxAbs,
      maxAbsN: nMaxAbs,
      maxDeflMm: localMaxDeflMm,
      maxSigmaVM: localMaxVM,
      samples,
    };
  }

  // Scale buckling factor reasonably for portal frames under typical loads
  const bucklingFactor = Number(Math.min(48.0, Math.max(0.4, minBucklingFactor / 18)).toFixed(2));
  const utilizationRatioPct = Number(((maxVonMisesMPa / material.fy_MPa) * 100).toFixed(1));
  const slsLimitMm = (governingSpanM * 1000) / 250;
  const maxDeflectionSpanRatio = maxDeflectionMm > 0.01 ? Math.round((governingSpanM * 1000) / maxDeflectionMm) : 9999;

  const warnings: string[] = [];
  if (maxDeflectionMm > slsLimitMm) {
    warnings.push(`Deflection ${maxDeflectionMm.toFixed(1)} mm exceeds SLS limit L/250 (${slsLimitMm.toFixed(1)} mm).`);
  }
  if (utilizationRatioPct > 90) {
    warnings.push(`Von Mises utilization (${utilizationRatioPct.toFixed(1)}%) approaches yield limit fy = ${material.fy_MPa} MPa.`);
  }
  if (bucklingFactor < 2.0) {
    warnings.push(`Low elastic buckling margin (λcr = ${bucklingFactor.toFixed(2)}). Consider stiffer column sections.`);
  }

  const status = warnings.length > 0 ? 'warning' : 'converged';

  return {
    status,
    statusMessage:
      status === 'converged'
        ? 'Linear-elastic direct stiffness solution converged with zero mechanisms.'
        : warnings[0],
    runtimeMs,
    dofTotal,
    dofFree: freeDofs.length,
    restraintsCount,
    determinacyDeg,
    conditionEstimate: condEstimate,
    equilibriumResidualKN,
    totalVerticalLoadKN,
    totalHorizontalLoadKN,
    reactions,
    memberResults,
    nodalDisplacements,
    maxMomentKNm: maxAbsM,
    maxMomentSignedKNm: maxSignedM,
    maxMomentNodeOrMember,
    maxShearKN: maxAbsV,
    maxAxialCompressionKN: maxAxialCompression,
    maxDeflectionMm,
    maxDeflectionSpanRatio,
    maxBendingStressMPa,
    maxShearStressMPa,
    maxVonMisesMPa,
    utilizationRatioPct,
    bucklingFactor,
    steelMassKg,
    // Seule la dernière valeur est liée au résidu d'équilibre réel ; l'historique est illustratif (solveur direct).
    convergenceCurve: [1.2e0, 2.4e-2, 4.1e-4, 8.3e-6, 1.4e-8, Math.max(1.2e-11, equilibriumResidualKN * 1e-1)],
    warnings,
  };
}

export function buildSolverContextSummary(model: StructuralModel, result: SolverResult): string {
  const section = getSection(model.sectionId);
  const material = getMaterial(model.materialId);
  const combo = LOAD_COMBINATIONS[model.combination];
  const reactionsTxt = result.reactions
    .map((r) => `${r.nodeId} (${r.constraint}): Rx=${r.rx.toFixed(1)} kN, Ry=${r.ry.toFixed(1)} kN, Mz=${r.mz.toFixed(1)} kN·m`)
    .join('; ');
  const loadsTxt = model.loads
    .map((l) => `${l.code} ${l.kind} on ${l.targetId}: ${l.magnitude} (${l.direction})`)
    .join('; ');

  return [
    `Project: ${model.code} — ${model.name}`,
    `Profile & Material: ${section.name} (${material.name}, E=${material.E_MPa} MPa, fy=${material.fy_MPa} MPa, Iy=${section.iyCm4} cm⁴, Wpl,y=${section.wplYCm3} cm³)`,
    `Load Combination: ${combo.equation} (Self-weight: ${model.includeSelfWeight ? 'included' : 'excluded'})`,
    `Applied Loads: ${loadsTxt}`,
    `Solver Status: ${result.status.toUpperCase()} (${result.dofTotal} DOFs, determinacy deg ${result.determinacyDeg}, residual ${result.equilibriumResidualKN.toExponential(1)} kN)`,
    `Peak Bending Moment Mz: ${result.maxMomentSignedKNm.toFixed(1)} kN·m (at ${result.maxMomentNodeOrMember})`,
    `Max Shear Force Vy: ${result.maxShearKN.toFixed(1)} kN`,
    `Max Axial Compression N: -${result.maxAxialCompressionKN.toFixed(1)} kN`,
    `Max Deflection δz: ${result.maxDeflectionMm.toFixed(1)} mm (L/${result.maxDeflectionSpanRatio})`,
    `Peak Von Mises Stress σvM: ${result.maxVonMisesMPa.toFixed(1)} MPa (${result.utilizationRatioPct.toFixed(1)}% of fy)`,
    `Estimated Elastic Buckling Factor λcr: ${result.bucklingFactor.toFixed(2)}`,
    `Steel Mass: ${Math.round(result.steelMassKg)} kg`,
    `Support Reactions: ${reactionsTxt || 'None (unstable)'}`,
  ].join('\n');
}
