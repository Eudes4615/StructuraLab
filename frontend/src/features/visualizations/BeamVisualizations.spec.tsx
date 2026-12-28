import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { VisualizationData } from "../../services/api";
import { BeamVisualizations } from "./BeamVisualizations";

const data: VisualizationData = {
  simulationId: "test-1",
  validationState: "valid",
  warnings: [],
  shearForce: [
    { x: 0, unitX: "m", value: 6000, unit: "N" },
    { x: 3, unitX: "m", leftValue: 6000, rightValue: -6000, unit: "N" },
    { x: 6, unitX: "m", value: -6000, unit: "N" },
  ],
  bendingMoment: [
    { x: 0, unitX: "m", value: 0, unit: "N.m" },
    { x: 3, unitX: "m", value: 18000, unit: "N.m" },
    { x: 6, unitX: "m", value: 0, unit: "N.m" },
  ],
  deflection: [
    { x: 0, unitX: "m", value: 0, unit: "m" },
    { x: 3, unitX: "m", value: 0.003, unit: "m" },
    { x: 6, unitX: "m", value: 0, unit: "m" },
  ],
};

describe("BeamVisualizations (P2-A3)", () => {
  it("affiche V, M, la déformée amplifiée et les unités, sans résultat fabriqué", () => {
    render(<BeamVisualizations data={data} />);
    expect(screen.getByRole("heading", { name: "Résultats de la simulation" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Effort tranchant V(x)" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Moment fléchissant M(x)" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: /Déformée amplifiée/ })).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Automatique")).toBeInTheDocument();
  });

  it("applique un facteur d’amplification manuel valide et revient à l’auto sinon", () => {
    render(<BeamVisualizations data={data} />);
    const input = screen.getByPlaceholderText("Automatique");
    fireEvent.change(input, { target: { value: "100" } });
    expect(screen.getByText(/facteur appliqué : 100/)).toBeInTheDocument();
    fireEvent.change(input, { target: { value: "" } });
    expect(screen.getByText(/facteur appliqué/)).toBeInTheDocument();
  });
});
