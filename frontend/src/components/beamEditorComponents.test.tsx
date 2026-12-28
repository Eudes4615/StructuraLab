import { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { LoadEditor } from "./LoadEditor";
import { SupportSelector } from "./SupportSelector";
import type { BeamLoad, SupportConfiguration } from "./beamEditorTypes";

function SupportProbe() {
  const [value, setValue] = useState<SupportConfiguration>("simply_supported");
  return <SupportSelector value={value} onChange={setValue} />;
}

function LoadProbe({ onLoads }: { onLoads: (loads: BeamLoad[]) => void }) {
  const [loads, setLoads] = useState<BeamLoad[]>([]);
  return (
    <LoadEditor
      beamLength={6}
      loads={loads}
      onChange={(next) => {
        setLoads(next);
        onLoads(next);
      }}
    />
  );
}

describe("beam editor components (converti depuis le test autonome de la PR #15)", () => {
  it("présente exactement les deux configurations du contrat et notifie le parent", () => {
    render(<SupportProbe />);
    const inputs = screen.getAllByRole("radio");
    expect(inputs.map((input) => (input as HTMLInputElement).value)).toEqual(["simply_supported", "cantilever"]);
    fireEvent.click(inputs[1]);
    expect((inputs[1] as HTMLInputElement).checked).toBe(true);
  });

  it("crée une force ponctuelle au milieu et émet les modifications de position", () => {
    const onLoads = vi.fn<(loads: BeamLoad[]) => void>();
    render(<LoadProbe onLoads={onLoads} />);
    fireEvent.click(screen.getByRole("button", { name: "Ajouter une force ponctuelle" }));

    expect(onLoads).toHaveBeenCalled();
    const loads = onLoads.mock.calls.at(-1)?.[0] ?? [];
    expect(loads).toHaveLength(1);
    expect(loads[0].type).toBe("point_force");
    if (loads[0].type === "point_force") {
      expect(loads[0].position).toEqual({ value: 3, unit: "m" });
    }

    const positionInput = screen.getByLabelText(/Position x \(m\)/);
    fireEvent.change(positionInput, { target: { value: "4.5" } });
    const updated = onLoads.mock.calls.at(-1)?.[0] ?? [];
    expect(updated[0].type).toBe("point_force");
    if (updated[0].type === "point_force") {
      expect(updated[0].position.value).toBe(4.5);
    }
  });
});
