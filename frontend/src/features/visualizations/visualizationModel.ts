import type { VisualizationData, VisualizationPoint } from "../../services/api";

/**
 * Modèle pur de visualisation (P2-A3).
 *
 * Toutes les valeurs proviennent d'un `VisualizationData` produit par
 * `mapSimulationResult` à partir d'une réponse `SimulationResult` v1.0.
 * Aucune valeur scientifique n'est inventée ici : ce module ne fait que
 * convertir des séries déjà validées en coordonnées d'affichage SVG.
 */

export interface DiagramBounds {
  minX: number;
  maxX: number;
  minValue: number;
  maxValue: number;
  unitX: string;
  unit: string;
}

export interface ScaledPoint {
  /** Abscisse normalisée dans [0, 1] sur la portée. */
  x: number;
  /** Valeur signée d'origine (conservée pour les infobulles/légendes). */
  value: number;
}

function valuesOf(points: readonly VisualizationPoint[]): number[] {
  const values: number[] = [];
  for (const point of points) {
    if (point.leftValue !== undefined) values.push(point.leftValue);
    if (point.rightValue !== undefined) values.push(point.rightValue);
    if (point.value !== undefined) values.push(point.value);
  }
  return values;
}

/** Bornes d'une série ; retourne `null` si la série est vide ou non finie. */
export function diagramBounds(points: readonly VisualizationPoint[]): DiagramBounds | null {
  if (points.length === 0) return null;
  const values = valuesOf(points);
  if (values.length === 0 || values.some((value) => !Number.isFinite(value))) return null;
  const xs = points.map((point) => point.x);
  if (xs.some((x) => !Number.isFinite(x))) return null;
  return {
    minX: Math.min(...xs),
    maxX: Math.max(...xs),
    minValue: Math.min(...values),
    maxValue: Math.max(...values),
    unitX: points[0].unitX,
    unit: points[0].unit,
  };
}

/**
 * Met une série à l'échelle verticale [-1, 1] de façon symétrique autour de 0,
 * afin que l'axe zéro reste lisible pour V et M. La discontinuité de cisaillement
 * est conservée : un point à discontinuité produit deux points verticaux distincts.
 */
export function scaleSeries(points: readonly VisualizationPoint[]): ScaledPoint[] {
  const bounds = diagramBounds(points);
  if (!bounds) return [];
  const rangeX = bounds.maxX - bounds.minX;
  const amplitude = Math.max(Math.abs(bounds.minValue), Math.abs(bounds.maxValue));
  const scaleValue = (value: number): number => (amplitude === 0 ? 0 : value / amplitude);
  const scaleX = (x: number): number => (rangeX === 0 ? 0 : (x - bounds.minX) / rangeX);

  const scaled: ScaledPoint[] = [];
  for (const point of points) {
    if (point.leftValue !== undefined && point.rightValue !== undefined) {
      scaled.push({ x: scaleX(point.x), value: scaleValue(point.leftValue) });
      scaled.push({ x: scaleX(point.x), value: scaleValue(point.rightValue) });
    } else if (point.value !== undefined) {
      scaled.push({ x: scaleX(point.x), value: scaleValue(point.value) });
    }
  }
  return scaled;
}

/** Facteur d'amplification automatique : la flèche maximale tient dans la fenêtre. */
export function autoAmplification(deflection: readonly VisualizationPoint[]): number {
  const bounds = diagramBounds(deflection);
  if (!bounds) return 1;
  const amplitude = Math.max(Math.abs(bounds.minValue), Math.abs(bounds.maxValue));
  if (amplitude === 0) return 1;
  return 1 / amplitude;
}

export interface DeflectionPoint {
  /** Abscisse normalisée dans [0, 1]. */
  x: number;
  /** Flèche affichée (amplifiée, normalisée par la portée) — positive vers le bas. */
  y: number;
  /** Flèche réelle en mètres (convention v1.0 : positive vers le bas). */
  value: number;
}

/**
 * Prépare la déformée affichée : géométrie initiale (y = 0) comparée à la
 * déformée amplifiée. `amplification` est borné par l'appelant ; ici on exige
 * simplement un facteur fini strictement positif, sinon repli sur l'auto.
 */
export function prepareDeflection(
  deflection: readonly VisualizationPoint[],
  amplification: number,
): DeflectionPoint[] {
  const bounds = diagramBounds(deflection);
  if (!bounds) return [];
  const rangeX = bounds.maxX - bounds.minX;
  const factor = Number.isFinite(amplification) && amplification > 0 ? amplification : autoAmplification(deflection);
  return deflection.flatMap((point) => {
    if (point.value === undefined || !Number.isFinite(point.value)) return [];
    const x = rangeX === 0 ? 0 : (point.x - bounds.minX) / rangeX;
    // Affichage : vers le bas = positif en valeur, converti en coordonnée SVG y croissante.
    const y = rangeX === 0 ? 0 : (point.value * factor) / rangeX;
    return [{ x, y, value: point.value }];
  });
}

/** Formate une valeur SI pour les axes et légendes (virgule française). */
export function formatSi(value: number, unit: string): string {
  if (!Number.isFinite(value)) return `— ${unit}`;
  const formatted = value.toLocaleString("fr-FR", { maximumFractionDigits: 6 });
  return `${formatted} ${unit}`;
}

export interface VisualizationSummary {
  simulationId: string;
  validationState: VisualizationData["validationState"];
  warnings: readonly string[];
  shear: DiagramBounds | null;
  moment: DiagramBounds | null;
  deflection: DiagramBounds | null;
}

export function summarizeVisualizations(data: VisualizationData): VisualizationSummary {
  return {
    simulationId: data.simulationId,
    validationState: data.validationState,
    warnings: data.warnings,
    shear: diagramBounds(data.shearForce),
    moment: diagramBounds(data.bendingMoment),
    deflection: diagramBounds(data.deflection),
  };
}
