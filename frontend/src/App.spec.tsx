import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { App, AppRoutes } from "./App";

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>,
  );
}

describe("StructuraLab application unifiée (Labs 1–5 + MVP v1.0)", () => {
  it("affiche la page d’accueil centrale avec l’accès aux cinq Labs et au MVP", () => {
    render(<App />);

    expect(screen.getByRole("heading", { level: 1, name: "StructuraLab" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Ouvrir LAB 1/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Ouvrir LAB 2/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Ouvrir LAB 3/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Ouvrir LAB 4/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Ouvrir LAB 5/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Ouvrir MVP v1\.0/i })).toBeInTheDocument();
  });

  it("préserve le laboratoire poutre MVP et l’exercice à trous sur /mvp sans résultat fabriqué", () => {
    renderAt("/mvp");

    expect(screen.getByRole("heading", { level: 1, name: "Laboratoire interactif" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Paramètres de la poutre" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Lancer la simulation" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Exercice optionnel à trous" })).toBeInTheDocument();
    expect(screen.queryByText(/Résultats de la simulation/)).not.toBeInTheDocument();
  });

  it("monte chacun des cinq Labs sur sa route dédiée", () => {
    const lab1 = renderAt("/lab1/lab-structural");
    expect(screen.getAllByText(/Structural Mechanics/i).length).toBeGreaterThan(0);
    lab1.unmount();

    const lab2 = renderAt("/lab2/geotech");
    expect(screen.getAllByText(/Geotechnical/i).length).toBeGreaterThan(0);
    lab2.unmount();

    const lab3 = renderAt("/lab3/adaptive-hub");
    expect(screen.getAllByText(/Apprentissage|Adaptatif/i).length).toBeGreaterThan(0);
    lab3.unmount();

    const lab4 = renderAt("/lab4/dashboard");
    expect(screen.getAllByText(/Transversal|NAFEMS/i).length).toBeGreaterThan(0);
    lab4.unmount();

    const lab5 = renderAt("/lab5/researcher-dashboard");
    expect(screen.getAllByText(/Chercheur|Research/i).length).toBeGreaterThan(0);
    lab5.unmount();
  });

  it("affiche la page 404 pour une route inexistante", () => {
    renderAt("/route-inexistante");

    expect(screen.getByRole("heading", { level: 1, name: "Cette page n’existe pas" })).toBeInTheDocument();
    expect(screen.getByText("/route-inexistante")).toBeInTheDocument();
  });
});
