import { describe, expect, it } from "vitest";
import {
  autoAmplification,
  diagramBounds,
  formatSi,
  prepareDeflection,
  scaleSeries,
} from "./visualizationModel";
import type { VisualizationPoint } from "../../services/api";

const shear: VisualizationPoint[] = [
  { x: 0, unitX: "m", value: 6000, unit: "N" },
  { x: 3, unitX: "m", leftValue: 6000, rightValue: -6000, unit: "N" },
  { x: 6, unitX: "m", value: -6000, unit: "N" },
];

describe("visualizationModel (P2-A3)", () => {
  it("conserve la discontinuité de cisaillement en deux points verticaux", () => {
    const scaled = scaleSeries(shear);
    expect(scaled).toHaveLength(4);
    expect(scaled[1]).toEqual({ x: 0.5, value: 1 });
    expect(scaled[2]).toEqual({ x: 0.5, value: -1 });
  });

  it("normalise symétriquement autour de zéro et gère la série nulle", () => {
    const bounds = diagramBounds(shear);
    expect(bounds).toMatchObject({ minX: 0, maxX: 6, minValue: -6000, maxValue: 6000, unit: "N" });

    const zeros: VisualizationPoint[] = [
      { x: 0, unitX: "m", value: 0, unit: "N.m" },
      { x: 6, unitX: "m", value: 0, unit: "N.m" },
    ];
    expect(scaleSeries(zeros).every((point) => point.value === 0)).toBe(true);
    expect(diagramBounds([])).toBeNull();
  });

  it("amplifie la déformée et la compare à la géométrie initiale", () => {
    const deflection: VisualizationPoint[] = [
      { x: 0, unitX: "m", value: 0, unit: "m" },
      { x: 3, unitX: "m", value: 0.003, unit: "m" },
      { x: 6, unitX: "m", value: 0, unit: "m" },
    ];
    const auto = autoAmplification(deflection);
    expect(auto).toBeCloseTo(1 / 0.003);
    const prepared = prepareDeflection(deflection, auto);
    expect(prepared[1].x).toBeCloseTo(0.5);
    expect(prepared[1].value).toBe(0.003);
    // Repli automatique si le facteur manuel est invalide.
    expect(prepareDeflection(deflection, Number.NaN)[1].value).toBe(0.003);
  });

  it("formate les unités SI en français", () => {
    expect(formatSi(6000, "N")).toContain("N");
    expect(formatSi(Number.NaN, "N.m")).toContain("—");
  });
});
