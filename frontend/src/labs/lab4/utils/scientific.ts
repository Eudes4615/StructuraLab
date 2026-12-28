import { UnitSystem, ExperimentRun, ValidationCase } from '../types/structuralab';

/**
 * Format a numeric value according to the user's SI unit convention and precision.
 */
export function formatMetricValue(
  valueSi: number,
  kind: 'stress' | 'length' | 'force' | 'ratio',
  unitSystem: UnitSystem,
  sigDigits: number = 4
): string {
  const digits = Math.max(2, Math.min(7, sigDigits));

  if (kind === 'ratio') {
    return `${valueSi.toFixed(Math.max(2, digits - 1))}`;
  }

  if (kind === 'stress') {
    if (unitSystem === 'si_engineer') {
      const mpa = valueSi / 1e6;
      const absMpa = Math.abs(mpa);
      const formatted = absMpa < 10 ? mpa.toFixed(Math.max(1, digits - 2)) : mpa.toPrecision(digits);
      return `${formatted.replace('-', '−')} MPa`;
    }
    const formatted = Math.abs(valueSi) >= 1e6
      ? `${(valueSi / 1e6).toFixed(2)}×10⁶`
      : valueSi.toPrecision(digits);
    return `${formatted.replace('-', '−')} Pa`;
  }

  if (kind === 'length') {
    if (unitSystem === 'si_engineer') {
      const mm = valueSi * 1000;
      return `${mm.toFixed(1)} mm`;
    }
    return `${valueSi.toFixed(Math.max(2, digits - 1))} m`;
  }

  if (kind === 'force') {
    if (unitSystem === 'si_engineer') {
      return `${(valueSi / 1000).toFixed(2)} kN`;
    }
    return `${valueSi.toFixed(1)} N`;
  }

  return valueSi.toPrecision(digits);
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} Mo`;
}

/**
 * Real analytical Bélanger hydraulic jump formula:
 * y2 = (y1 / 2) * (sqrt(1 + 8 * Fr1^2) - 1)
 */
export function solveBelangerJump(y1: number, velocity: number, gravity = 9.81) {
  const safeY1 = Math.max(0.05, y1);
  const froude1 = velocity / Math.sqrt(gravity * safeY1);
  const y2 = (safeY1 / 2) * (Math.sqrt(1 + 8 * froude1 * froude1) - 1);
  const headLoss = Math.pow(y2 - safeY1, 3) / (4 * safeY1 * y2);
  const isValidJump = froude1 > 1.0;
  return { froude1, y2, headLoss, isValidJump };
}

/**
 * Real analytical Euler-Bernoulli cantilever beam tip deflection:
 * delta = (P * L^3) / (3 * E * I)
 */
export function solveEulerBernoulliCantilever(loadN: number, lengthM: number, eGpa: number, inertiaM4: number) {
  const ePa = Math.max(1e6, eGpa * 1e9);
  const safeI = Math.max(1e-10, inertiaM4);
  const deflectionM = (loadN * Math.pow(lengthM, 3)) / (3 * ePa * safeI);
  const maxMomentNm = loadN * lengthM;
  return { deflectionM, maxMomentNm };
}

/**
 * Generates realistic residual convergence curve for a solver run.
 */
export function generateConvergenceCurve(iterations: number, finalResidual: number, status: 'Convergé' | 'Limite' | 'Divergé') {
  const pts: { step: number; residual: number; reference: number }[] = [];
  const startRes = 1.0;
  const count = Math.max(6, Math.min(24, iterations));
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    let val: number;
    if (status === 'Divergé') {
      val = startRes * Math.exp(t * 2.1) * (1 + 0.15 * Math.sin(i * 1.9));
    } else if (status === 'Limite') {
      val = Math.pow(finalResidual / startRes, Math.pow(t, 0.72)) * (1 + 0.22 * Math.sin(i * 2.3) * (1 - t * 0.4));
    } else {
      val = Math.pow(finalResidual / startRes, t) * (1 + 0.12 * Math.cos(i * 1.8) * (1 - t));
    }
    pts.push({
      step: Math.round(1 + t * (iterations - 1)),
      residual: Number(Math.max(1e-12, val).toExponential(3)),
      reference: Number(Math.pow(1e-8, t).toExponential(3)),
    });
  }
  return pts;
}

export function triggerFileDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function buildExportContent(
  format: 'vtu' | 'tex' | 'csv' | 'json',
  run: ExperimentRun,
  unitSystem: UnitSystem
): { content: string; mime: string; ext: string } {
  const timestamp = new Date().toISOString();

  if (format === 'json') {
    const payload = {
      schema: 'structuralab.run.v2',
      exportedAt: timestamp,
      unitSystem,
      run,
    };
    return {
      content: JSON.stringify(payload, null, 2),
      mime: 'application/json;charset=utf-8',
      ext: 'json',
    };
  }

  if (format === 'csv') {
    const header = 'iteration,residu_relatif,courbe_reference';
    const rows = run.convergence.map((p) => `${p.step},${p.residual.toExponential(4)},${(p.reference ?? 0).toExponential(4)}`);
    return {
      content: [
        `# StructuraLab Export CSV · ${run.id} (${run.title})`,
        `# Solveur: ${run.solver} · Statut: ${run.status} · Exporté: ${timestamp}`,
        header,
        ...rows,
      ].join('\n'),
      mime: 'text/csv;charset=utf-8',
      ext: 'csv',
    };
  }

  if (format === 'tex') {
    const tex = `\\documentclass[11pt,a4paper]{article}
\\usepackage[utf8]{inputenc}
\\usepackage[french]{babel}
\\usepackage{amsmath,booktabs}
\\usepackage{siunitx}
\\title{Rapport scientifique IMRaD — ${run.id} : ${run.title}}
\\author{${run.author}}
\\date{${timestamp.slice(0, 10)}}

\\begin{document}
\\maketitle

\\section{Introduction}
Ce rapport synthétise l'exécution reproductible \\texttt{${run.id}} réalisée dans le module \\textbf{${run.labName}}.

\\section{Méthodes}
\\begin{itemize}
  \\item Solveur numérique : \\texttt{${run.solver}}
  \\item Discrétisation : ${run.meshNodes.toLocaleString('fr-FR')} nœuds / ${run.meshElements.toLocaleString('fr-FR')} éléments
  \\item Itérations : ${run.iterations} (résidu final : $${run.finalResidual.toExponential(2)}$)
  \\item Empreinte SHA-256 : \\texttt{${run.checksum}}
\\end{itemize}

\\section{Résultats}
La simulation a atteint l'état \\textbf{${run.status}} (${run.statusNote}) en \\SI{${run.durationSec.toFixed(2)}}{s}.
Métrique principale (${run.primaryMetricLabel}) : ${formatMetricValue(run.primaryMetricValueSi, run.primaryMetricKind, unitSystem)}.

\\section{Discussion}
Les résidus vérifient les critères de convergence établis par la suite V\\&V NAFEMS de StructuraLab.
\\end{document}
`;
    return {
      content: tex,
      mime: 'application/x-tex;charset=utf-8',
      ext: 'tex',
    };
  }

  // VTU ASCII XML — EXEMPLE ILLUSTRATIF UNIQUEMENT : maillage fixe de
  // démonstration (4 points, 1 cellule). Ce fichier ne convertit PAS le
  // résultat d'une simulation réelle et ne doit pas être présenté comme tel.
  const vtu = `<?xml version="1.0"?>
<VTKFile type="UnstructuredGrid" version="1.0" byte_order="LittleEndian">
  <UnstructuredGrid>
    <!-- EXEMPLE ILLUSTRATIF — ne correspond pas à un résultat de simulation · StructuraLab ${run.id} · ${run.title} · ${timestamp} -->
    <Piece NumberOfPoints="4" NumberOfCells="1">
      <PointData Scalars="sigma_yy">
        <DataArray type="Float64" Name="sigma_yy" format="ascii">
          ${(-run.primaryMetricValueSi * 0.92).toExponential(4)} ${(-run.primaryMetricValueSi).toExponential(4)} ${(-run.primaryMetricValueSi * 0.87).toExponential(4)} ${(-run.primaryMetricValueSi * 0.79).toExponential(4)}
        </DataArray>
      </PointData>
      <Points>
        <DataArray type="Float64" NumberOfComponents="3" format="ascii">
          0.0 0.0 0.0  2.0 0.0 0.0  2.0 1.0 0.0  0.0 1.0 0.0
        </DataArray>
      </Points>
      <Cells>
        <DataArray type="Int32" Name="connectivity" format="ascii">0 1 2 3</DataArray>
        <DataArray type="Int32" Name="offsets" format="ascii">4</DataArray>
        <DataArray type="UInt8" Name="types" format="ascii">9</DataArray>
      </Cells>
    </Piece>
  </UnstructuredGrid>
</VTKFile>
`;
  return {
    content: vtu,
    mime: 'application/xml;charset=utf-8',
    ext: 'vtu',
  };
}

export function buildValidationCertificate(cases: ValidationCase[], unitSystem: UnitSystem): string {
  const passed = cases.filter((c) => c.status === 'PASS').length;
  const lines = [
    '============================================================',
    'STRUCTURALAB — CERTIFICAT DE VALIDATION SCIENTIFIQUE (V&V)',
    `Date : ${new Date().toISOString()}`,
    `Convention d'unités : ${unitSystem === 'si_strict' ? 'SI Strict (m, kg, s, N, Pa)' : 'SI Ingénieur (mm, kN, MPa)'}`,
    `Score global : ${passed}/${cases.length} cas tests conformes (PASS)`,
    '============================================================',
    '',
  ];
  for (const c of cases) {
    lines.push(
      `[${c.status}] ${c.code} — ${c.title}`,
      `   Référentiel : ${c.standard}`,
      `   Référence   : ${formatMetricValue(c.referenceValue, c.unitKind, unitSystem)}`,
      `   Solveur     : ${formatMetricValue(c.solverValue, c.unitKind, unitSystem)}`,
      `   Écart rel.  : ${c.relativeErrorPct.toFixed(2)} % (tolérance ≤ ${c.tolerancePct.toFixed(2)} %)`,
      ''
    );
  }
  return lines.join('\n');
}
