import { useEffect, useState } from "react";
import { validateBeamLoads, type BeamLoad, type PointForce, type UniformlyDistributedLoad } from "./beamEditorTypes";

export interface LoadEditorProps {
  beamLength: number;
  loads: readonly BeamLoad[];
  onChange: (loads: BeamLoad[]) => void;
  disabled?: boolean;
}

interface NumericFieldProps {
  label: string;
  value: number;
  min?: number;
  max?: number;
  disabled: boolean;
  onCommit: (value: number) => void;
}

function NumericField({ label, value, min, max, disabled, onCommit }: NumericFieldProps) {
  const [draft, setDraft] = useState(String(value));

  useEffect(() => setDraft(String(value)), [value]);

  function handleChange(raw: string) {
    setDraft(raw);
    if (!raw.trim()) return;
    const parsed = Number(raw);
    if (Number.isFinite(parsed)) onCommit(parsed);
  }

  const invalidDraft = !draft.trim() || !Number.isFinite(Number(draft));
  return (
    <label style={{ display: "block", marginBlock: "0.5rem" }}>
      {label}{" "}
      <input
        type="number"
        inputMode="decimal"
        step="any"
        min={min}
        max={max}
        value={draft}
        disabled={disabled}
        aria-invalid={invalidDraft || undefined}
        onChange={(event) => handleChange(event.currentTarget.value)}
      />
    </label>
  );
}

let nextLoadId = 0;
function createLoadId(existing: readonly BeamLoad[]): string {
  let candidate: string;
  do {
    nextLoadId += 1;
    candidate = `load-${Date.now().toString(36)}-${nextLoadId.toString(36)}`;
  } while (existing.some((load) => load.id === candidate));
  return candidate;
}

/** Éditeur indépendant de charges v1.0; il ne déclenche pas la simulation. */
export function LoadEditor({ beamLength, loads, onChange, disabled = false }: LoadEditorProps) {
  const canAdd = Number.isFinite(beamLength) && beamLength > 0;
  const issues = validateBeamLoads(loads, beamLength);

  function updateLoad(id: string, updater: (load: BeamLoad) => BeamLoad) {
    onChange(loads.map((load) => load.id === id ? updater(load) : load));
  }

  function addPointForce() {
    const load: PointForce = {
      id: createLoadId(loads),
      type: "point_force",
      magnitude: { value: 1000, unit: "N" },
      position: { value: beamLength / 2, unit: "m" },
    };
    onChange([...loads, load]);
  }

  function addDistributedLoad() {
    const load: UniformlyDistributedLoad = {
      id: createLoadId(loads),
      type: "uniformly_distributed_load",
      magnitude: { value: 500, unit: "N/m" },
      start_position: { value: 0, unit: "m" },
      end_position: { value: beamLength, unit: "m" },
    };
    onChange([...loads, load]);
  }

  function removeLoad(id: string) {
    onChange(loads.filter((load) => load.id !== id));
  }

  return (
    <section aria-labelledby="load-editor-title">
      <h2 id="load-editor-title">Charges de la poutre</h2>
      <p>Les valeurs sont saisies en unités SI. Les signes positifs désignent une charge vers le bas; les signes négatifs, vers le haut.</p>
      <div>
        <button type="button" disabled={disabled || !canAdd} onClick={addPointForce}>Ajouter une force ponctuelle</button>{" "}
        <button type="button" disabled={disabled || !canAdd} onClick={addDistributedLoad}>Ajouter une charge uniformément répartie</button>
      </div>

      {loads.length === 0 ? <p>Aucune charge ajoutée.</p> : null}
      <ol>
        {loads.map((load, index) => (
          <li key={load.id} style={{ borderBlockStart: "1px solid currentColor", marginBlock: "1rem", paddingBlock: "0.75rem" }}>
            <h3>{load.type === "point_force" ? `Force ponctuelle ${index + 1}` : `Charge répartie ${index + 1}`}</h3>
            <NumericField
              label={load.type === "point_force" ? "Magnitude (N)" : "Intensité (N/m)"}
              value={load.magnitude.value}
              disabled={disabled}
              onCommit={(value) => updateLoad(load.id, (current) => current.type === "point_force"
                ? { ...current, magnitude: { value, unit: "N" } }
                : { ...current, magnitude: { value, unit: "N/m" } })}
            />
            {load.type === "point_force" ? (
              <NumericField
                label="Position x (m)"
                value={load.position.value}
                min={0}
                max={beamLength}
                disabled={disabled}
                onCommit={(value) => updateLoad(load.id, (current) => current.type === "point_force" ? { ...current, position: { value, unit: "m" } } : current)}
              />
            ) : (
              <>
                <NumericField
                  label="Début x (m)"
                  value={load.start_position.value}
                  min={0}
                  max={beamLength}
                  disabled={disabled}
                  onCommit={(value) => updateLoad(load.id, (current) => current.type === "uniformly_distributed_load" ? { ...current, start_position: { value, unit: "m" } } : current)}
                />
                <NumericField
                  label="Fin x (m)"
                  value={load.end_position.value}
                  min={0}
                  max={beamLength}
                  disabled={disabled}
                  onCommit={(value) => updateLoad(load.id, (current) => current.type === "uniformly_distributed_load" ? { ...current, end_position: { value, unit: "m" } } : current)}
                />
              </>
            )}
            <button type="button" disabled={disabled} onClick={() => removeLoad(load.id)}>Supprimer cette charge</button>
          </li>
        ))}
      </ol>

      {issues.length > 0 ? (
        <div role="alert" aria-live="polite">
          <strong>Vérifiez les données avant la simulation :</strong>
          <ul>{issues.map((issue, index) => <li key={`${issue.code}-${issue.loadId ?? "beam"}-${index}`}>{issue.message}</li>)}</ul>
        </div>
      ) : null}
    </section>
  );
}
