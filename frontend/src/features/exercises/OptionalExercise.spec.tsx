import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { EXERCISE_CASES, OptionalExercise } from "./OptionalExercise";

describe("OptionalExercise (P4-A2)", () => {
  it("contient les quatre cas de référence vérifiés du document pédagogique", () => {
    expect(EXERCISE_CASES.map((item) => item.id)).toEqual(["SS-01", "SS-02", "C-01", "C-02"]);
    expect(EXERCISE_CASES[0].expected).toMatchObject({ reaction: 6000, maxMoment: 18000, maxDeflection: 0.003375 });
    expect(EXERCISE_CASES[2].expected).toMatchObject({ reaction: 5000, momentReaction: 15000, maxMoment: 15000 });
  });

  it("valide des réponses exactes pour SS-01", () => {
    render(<OptionalExercise />);
    fireEvent.change(screen.getByLabelText(/Chaque réaction/), { target: { value: "6000" } });
    fireEvent.change(screen.getByLabelText(/Moment maximal/), { target: { value: "18000" } });
    fireEvent.change(screen.getByLabelText(/Flèche maximale/), { target: { value: "0.003375" } });
    fireEvent.click(screen.getByRole("button", { name: "Vérifier mes réponses" }));
    expect(screen.getByText(/Toutes les valeurs sont correctes/)).toBeInTheDocument();
  });

  it("diagnostique une flèche nulle en console (D05) et un signe opposé (D04)", () => {
    render(<OptionalExercise />);
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "C-01" } });
    fireEvent.change(screen.getByLabelText(/Réaction verticale/), { target: { value: "-5000" } });
    fireEvent.change(screen.getByLabelText(/Moment de réaction/), { target: { value: "15000" } });
    fireEvent.change(screen.getByLabelText(/Moment maximal/), { target: { value: "15000" } });
    fireEvent.change(screen.getByLabelText(/Flèche maximale/), { target: { value: "0" } });
    fireEvent.click(screen.getByRole("button", { name: "Vérifier mes réponses" }));
    expect(screen.getByText(/signe opposé \(D04\)/)).toBeInTheDocument();
    expect(screen.getByText(/flèche nulle annoncée.*\(D05\)/)).toBeInTheDocument();
  });

  it("déclare explicitement qu’aucun profil apprenant n’est mis à jour", () => {
    render(<OptionalExercise />);
    expect(screen.getByText(/Aucun profil apprenant n’est mis à jour/)).toBeInTheDocument();
  });
});
