import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { App } from "./App";

describe("frontend parcours étudiant (P2-A1/P2-A5/P4-A2)", () => {
  it("affiche le laboratoire et l’exercice sans résultat de simulation fabriqué", () => {
    render(<App />);

    expect(screen.getByRole("heading", { level: 1, name: "Laboratoire interactif" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Paramètres de la poutre" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Lancer la simulation" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Exercice optionnel à trous" })).toBeInTheDocument();
    // Aucun diagramme/résultat avant une réponse réelle du backend.
    expect(screen.queryByText(/Résultats de la simulation/)).not.toBeInTheDocument();
  });
});
