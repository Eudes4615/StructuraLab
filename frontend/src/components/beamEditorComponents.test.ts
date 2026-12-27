import { createElement } from "react";
import TestRenderer, { act } from "react-test-renderer";
import { LoadEditor } from "./LoadEditor";
import { SupportSelector } from "./SupportSelector";
import type { BeamLoad, SupportConfiguration } from "./beamEditorTypes";

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

async function main(): Promise<void> {
  let selected: SupportConfiguration = "simply_supported";
  const selectedNow = () => selected;
  let supportRenderer!: TestRenderer.ReactTestRenderer;
  await act(async () => {
    supportRenderer = TestRenderer.create(createElement(SupportSelector, {
      value: selected,
      onChange: (next: SupportConfiguration) => { selected = next; },
    }));
  });
  const supportInputs = supportRenderer.root.findAllByType("input");
  assert(supportInputs.length === 2, "support selector must present exactly the two contract configurations");
  assert(supportInputs.map((input) => input.props.value).join(",") === "simply_supported,cantilever", "support selector values must match schema v1.0");
  await act(async () => { supportInputs[1].props.onChange(); });
  assert(selectedNow() === "cantilever", "selecting the second canonical support arrangement should notify the parent");
  await act(async () => { supportRenderer.unmount(); });

  let loads: BeamLoad[] = [];
  const loadsNow = () => loads;
  const renderLoadEditor = () => createElement(LoadEditor, {
    beamLength: 6,
    loads,
    onChange: (next: BeamLoad[]) => { loads = next; },
  });
  let loadRenderer!: TestRenderer.ReactTestRenderer;
  await act(async () => { loadRenderer = TestRenderer.create(renderLoadEditor()); });
  const addPointButton = loadRenderer.root.findAllByType("button")[0];
  await act(async () => { addPointButton.props.onClick(); });
  assert(loads.length === 1 && loads[0].type === "point_force", "point-force action should create a contract-shaped load");
  if (loads[0].type !== "point_force") throw new Error("Expected point force");
  assert(loads[0].position.value === 3 && loads[0].position.unit === "m", "new point force should default to midspan in SI units");

  await act(async () => { loadRenderer.update(renderLoadEditor()); });
  const pointInputs = loadRenderer.root.findAllByType("input");
  await act(async () => { pointInputs[1].props.onChange({ currentTarget: { value: "4.5" } }); });
  const updatedLoads = loadsNow();
  assert(updatedLoads[0].type === "point_force" && updatedLoads[0].position.value === 4.5, "position edits should be emitted to the parent in metres");
  await act(async () => { loadRenderer.unmount(); });

  console.log("beam editor component tests: passed");
}

void main();
