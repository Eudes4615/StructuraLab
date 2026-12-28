import { describe, expect, it } from 'vitest';
import { solveGeotech, solveHydraulics } from './solvers';
import { DEFAULT_GEOTECH_PARAMS, DEFAULT_HYDRAULICS_PARAMS } from '../data/presets';

/**
 * Audit 2026-12-29 :
 * - le « FEM SSR » Lab 2 est une estimation dérivée du FoS Bishop
 *   (FoS − 0,03) : l'accord LEM/SSR ne peut pas être PASS par construction ;
 * - la profondeur normale hydraulique est la valeur Manning brute
 *   (aucun recalage sur 1,92 m).
 */
describe('Lab2 solvers (audit corrections)', () => {
  it('géotechnique : SSR dérivé du FoS Bishop et accord non vérifié indépendamment', () => {
    const result = solveGeotech(DEFAULT_GEOTECH_PARAMS);
    expect(result.femSsr).toBeCloseTo(Math.max(0.5, result.bishopFos - 0.03), 2);
    const agreement = result.validation.find((v) => v.label.includes('LEM vs.'));
    expect(agreement).toBeDefined();
    expect(agreement!.status).toBe('WARN');
    expect(agreement!.label).toContain('not independently verified');
  });

  it('hydraulique : profondeur normale positive sans recalage forcé', () => {
    const result = solveHydraulics(DEFAULT_HYDRAULICS_PARAMS);
    expect(result.normalDepth).toBeGreaterThan(0);
    expect(Number.isFinite(result.normalDepth)).toBe(true);
  });
});
