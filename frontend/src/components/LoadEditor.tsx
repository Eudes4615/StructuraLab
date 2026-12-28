import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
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
    <label className="flex flex-col gap-1.5">
      <span className="font-label text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
        {label}
      </span>
      <input
        type="number"
        inputMode="decimal"
        step="any"
        min={min}
        max={max}
        value={draft}
        disabled={disabled}
        aria-invalid={invalidDraft || undefined}
        className="mvp-input"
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
    onChange(loads.map((load) => (load.id === id ? updater(load) : load)));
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
    <section aria-labelledby="load-editor-title" className="flex flex-col gap-3 pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 id="load-editor-title" className="font-headline text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface">
            Charges de la poutre
          </h2>
          <p className="text-[12.5px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
            Les valeurs sont saisies en unités SI. Les signes positifs désignent une charge vers le bas; les signes négatifs, vers le haut.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={disabled || !canAdd}
            onClick={addPointForce}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container hover:border-light-primary dark:hover:border-dark-primary text-[12.5px] font-label font-medium whitespace-nowrap transition-colors disabled:opacity-50 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-light-primary dark:text-dark-primary" aria-hidden="true" />
            <span>Ajouter une force ponctuelle</span>
          </button>
          <button
            type="button"
            disabled={disabled || !canAdd}
            onClick={addDistributedLoad}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container hover:border-light-primary dark:hover:border-dark-primary text-[12.5px] font-label font-medium whitespace-nowrap transition-colors disabled:opacity-50 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-light-tertiary dark:text-dark-tertiary" aria-hidden="true" />
            <span>Ajouter une charge uniformément répartie</span>
          </button>
        </div>
      </div>

      {loads.length === 0 ? (
        <p className="p-4 rounded-md border border-dashed border-light-outline-variant dark:border-dark-outline-variant text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Aucune charge ajoutée.
        </p>
      ) : null}

      <ol className="flex flex-col gap-3">
        {loads.map((load, index) => (
          <li key={load.id} className="mvp-card p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60">
              <h3 className="font-title text-[13.5px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                {load.type === "point_force" ? `Force ponctuelle ${index + 1}` : `Charge répartie ${index + 1}`}
              </h3>
              <button
                type="button"
                disabled={disabled}
                onClick={() => removeLoad(load.id)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[12px] font-label font-medium text-light-error dark:text-dark-error hover:bg-light-error-container/60 dark:hover:bg-dark-error-container/40 transition-colors whitespace-nowrap disabled:opacity-50 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Supprimer cette charge</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <NumericField
                label={load.type === "point_force" ? "Magnitude (N)" : "Intensité (N/m)"}
                value={load.magnitude.value}
                disabled={disabled}
                onCommit={(value) =>
                  updateLoad(load.id, (current) =>
                    current.type === "point_force"
                      ? { ...current, magnitude: { value, unit: "N" } }
                      : { ...current, magnitude: { value, unit: "N/m" } },
                  )
                }
              />
              {load.type === "point_force" ? (
                <NumericField
                  label="Position x (m)"
                  value={load.position.value}
                  min={0}
                  max={beamLength}
                  disabled={disabled}
                  onCommit={(value) =>
                    updateLoad(load.id, (current) =>
                      current.type === "point_force" ? { ...current, position: { value, unit: "m" } } : current,
                    )
                  }
                />
              ) : (
                <>
                  <NumericField
                    label="Début x (m)"
                    value={load.start_position.value}
                    min={0}
                    max={beamLength}
                    disabled={disabled}
                    onCommit={(value) =>
                      updateLoad(load.id, (current) =>
                        current.type === "uniformly_distributed_load" ? { ...current, start_position: { value, unit: "m" } } : current,
                      )
                    }
                  />
                  <NumericField
                    label="Fin x (m)"
                    value={load.end_position.value}
                    min={0}
                    max={beamLength}
                    disabled={disabled}
                    onCommit={(value) =>
                      updateLoad(load.id, (current) =>
                        current.type === "uniformly_distributed_load" ? { ...current, end_position: { value, unit: "m" } } : current,
                      )
                    }
                  />
                </>
              )}
            </div>
          </li>
        ))}
      </ol>

      {issues.length > 0 ? (
        <div
          role="alert"
          aria-live="polite"
          className="p-3.5 rounded-md bg-light-error-container/70 dark:bg-dark-error-container/40 border border-light-error/40 dark:border-dark-error/40 text-light-on-error-container dark:text-dark-on-error-container text-[13px]"
        >
          <strong className="font-semibold">Vérifiez les données avant la simulation :</strong>
          <ul className="mt-1.5 list-disc list-inside space-y-0.5">
            {issues.map((issue, index) => (
              <li key={`${issue.code}-${issue.loadId ?? "beam"}-${index}`}>{issue.message}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
