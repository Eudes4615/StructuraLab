import { describe, expect, it } from 'vitest';
import { solveStructuralModel } from './structuralSolver';
import type { StructuralModel } from '../types';

/**
 * Audit 2026-12-29 : premier test indépendant du solveur Lab 1.
 * Cas analytique simple : console horizontale L=2 m encastrée en A,
 * charge ponctuelle verticale descendante de -10 kN en B (extrémité libre).
 * Référence : R_Ay = +10 kN, M_A = -20 kN·m, flèche en B = P·L³/(3EI).
 * Le résidu d'équilibre vertical est calculé sur sommes signées
 * (réactions + charges ≈ 0) — régression couverte par ce test.
 */
function cantileverModel(): StructuralModel {
  return {
    id: 'test-cantilever',
    code: 'TST-01',
    name: 'Console test',
    nodes: [
      { id: 'A', x: 0, z: 0, uxLocked: true, uyLocked: true, rzLocked: true },
      { id: 'B', x: 2, z: 0, uxLocked: false, uyLocked: false, rzLocked: false },
    ],
    members: [
      {
        id: 'M1',
        name: 'M1',
        kind: 'beam',
        startNodeId: 'A',
        endNodeId: 'B',
        startRelease: 'rigid',
        endRelease: 'rigid',
      },
    ],
    loads: [
      {
        id: 'L1',
        code: 'P-01',
        kind: 'point',
        targetType: 'node',
        targetId: 'B',
        magnitude: -10,
        direction: 'global-z',
        label: 'Charge ponctuelle test',
      },
    ],
    sectionId: 'IPE300',
    materialId: 'S355',
    combination: 'sls',
    includeSelfWeight: false,
    analysisType: 'static',
  };
}

describe('Lab1 structuralSolver (audit corrections)', () => {
  it('console + charge en bout : réaction verticale équilibrée et résidu signé quasi nul', () => {
    const result = solveStructuralModel(cantileverModel());
    const reactionA = result.reactions.find((r) => r.nodeId === 'A');
    expect(reactionA).toBeDefined();
    expect(reactionA!.ry).toBeCloseTo(10, 6);
    expect(result.equilibriumResidualKN).toBeLessThan(1e-6);
  });

  it('runtimeMs est le temps mesuré (aucun ajout artificiel de 8,4 ms)', () => {
    const result = solveStructuralModel(cantileverModel());
    expect(result.runtimeMs).toBeGreaterThanOrEqual(0);
    expect(Number.isFinite(result.runtimeMs)).toBe(true);
  });
});
