import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { App } from "./App";

describe("frontend scaffold", () => {
  it("renders the laboratory shell without fabricated simulation results", () => {
    render(<App />);

    expect(screen.getByRole("heading", { level: 1, name: "Laboratoire interactif" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "Scaffold P2-A1 prêt" })).toBeInTheDocument();
    expect(screen.queryByText(/réaction|moment|déformée/i)).not.toBeInTheDocument();
  });
});
