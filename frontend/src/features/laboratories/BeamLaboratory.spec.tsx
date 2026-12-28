import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  SimulationApiClient,
  type SimulationRequest,
  type SimulationResult,
} from "../../services/api";
import { BeamLaboratory, buildSimulationRequest } from "./BeamLaboratory";

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

const successResult: SimulationResult = {
  schema_version: "1.0",
  simulation_id: "lab-1",
  status: "ok",
  model: { type: "beam_2d_euler_bernoulli", assumptions: ["Euler-Bernoulli"] },
  units: { length: "m", force: "N", moment: "N.m", distributed_load: "N/m", stress: "Pa", deflection: "m", rotation: "rad" },
  reactions: [],
  diagrams: {
    shear_force: [
      { x: { value: 0, unit: "m" }, value: 6000, unit: "N" },
      { x: { value: 3, unit: "m" }, left_value: 6000, right_value: -6000, unit: "N" },
      { x: { value: 6, unit: "m" }, value: -6000, unit: "N" },
    ],
    bending_moment: [
      { x: { value: 0, unit: "m" }, value: 0, unit: "N.m" },
      { x: { value: 3, unit: "m" }, value: 18000, unit: "N.m" },
      { x: { value: 6, unit: "m" }, value: 0, unit: "N.m" },
    ],
    deflection: [
      { x: { value: 0, unit: "m" }, value: 0, unit: "m" },
      { x: { value: 3, unit: "m" }, value: 0.003, unit: "m" },
      { x: { value: 6, unit: "m" }, value: 0, unit: "m" },
    ],
  },
  extrema: {
    max_abs_shear: { value: 6000, position: { value: 0, unit: "m" }, unit: "N" },
    max_abs_moment: { value: 18000, position: { value: 3, unit: "m" }, unit: "N.m" },
    max_abs_deflection: { value: 0.003, position: { value: 3, unit: "m" }, unit: "m" },
  },
  validation: { state: "valid", checks: [] },
  warnings: [],
  solver: { method: "analytical", version: "test" },
};

describe("BeamLaboratory (P2-A1/P2-A5)", () => {
  it("construit une requête v1.0 SI depuis le formulaire", () => {
    const request: SimulationRequest = buildSimulationRequest({
      length: 6,
      youngModulus: 200e9,
      secondMomentOfArea: 8e-5,
      supportConfiguration: "simply_supported",
      loads: [{ id: "P1", type: "point_force", magnitude: { value: 12000, unit: "N" }, position: { value: 3, unit: "m" } }],
    });
    expect(request.schema_version).toBe("1.0");
    expect(request.model.geometry.length).toEqual({ value: 6, unit: "m" });
    expect(request.model.material.young_modulus).toEqual({ value: 200e9, unit: "Pa" });
    expect(request.loads[0].type).toBe("point_force");
  });

  it("affiche les diagrammes après une réponse ok simulée du fetch", async () => {
    const fetchImpl = vi.fn(async () => jsonResponse(successResult));
    const client = new SimulationApiClient({ fetchImpl });
    render(<BeamLaboratory client={client} />);

    fireEvent.click(screen.getByRole("button", { name: "Lancer la simulation" }));
    expect(await screen.findByRole("heading", { name: "Résultats de la simulation" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Effort tranchant V(x)" })).toBeInTheDocument();
    expect(fetchImpl).toHaveBeenCalled();
  });

  it("affiche l’erreur métier sans aucun diagramme", async () => {
    const fetchImpl = vi.fn(async () => jsonResponse({
      schema_version: "1.0",
      simulation_id: "lab-err",
      status: "error",
      error: { code: "INVALID_GEOMETRY", message: "Longueur invalide" },
    }));
    const client = new SimulationApiClient({ fetchImpl });
    render(<BeamLaboratory client={client} />);

    fireEvent.click(screen.getByRole("button", { name: "Lancer la simulation" }));
    expect(await screen.findByText(/Le moteur a refusé ce modèle/)).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Résultats de la simulation" })).not.toBeInTheDocument();
  });

  it("signale l’indisponibilité de l’endpoint sans inventer de résultat", async () => {
    const fetchImpl = vi.fn(async () => { throw new Error("Network error"); });
    const client = new SimulationApiClient({ fetchImpl });
    render(<BeamLaboratory client={client} />);

    fireEvent.click(screen.getByRole("button", { name: "Lancer la simulation" }));
    await waitFor(() => expect(screen.getByText(/La simulation n’a pas pu aboutir/)).toBeInTheDocument());
    expect(screen.queryByRole("heading", { name: "Résultats de la simulation" })).not.toBeInTheDocument();
  });
});
