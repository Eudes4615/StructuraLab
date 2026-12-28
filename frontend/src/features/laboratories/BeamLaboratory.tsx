import { useMemo, useRef, useState } from "react";
import { AlertCircle, Loader2, Play } from "lucide-react";
import { LoadEditor } from "../../components/LoadEditor";
import { SupportSelector } from "../../components/SupportSelector";
import {
  validateBeamLoads,
  type BeamLoad,
  type SupportConfiguration,
} from "../../components/beamEditorTypes";
import {
  ApiError,
  mapSimulationResult,
  runWithState,
  SimulationApiClient,
  type RequestState,
  type SimulationRequest,
  type VisualizationData,
} from "../../services/api";
import { BeamVisualizations } from "../visualizations/BeamVisualizations";

/**
 * Laboratoire interactif P2-A1 + connexion API P2-A5.
 */

export interface BeamLaboratoryProps {
  /** Client injectable pour les tests ; par défaut un client navigateur réel. */
  client?: SimulationApiClient;
}

interface BeamFormState {
  length: number;
  youngModulus: number;
  secondMomentOfArea: number;
  supportConfiguration: SupportConfiguration;
  loads: BeamLoad[];
}

const INITIAL_STATE: BeamFormState = {
  length: 6,
  youngModulus: 200e9,
  secondMomentOfArea: 8e-5,
  supportConfiguration: "simply_supported",
  loads: [
    {
      id: "P1",
      type: "point_force",
      magnitude: { value: 12000, unit: "N" },
      position: { value: 3, unit: "m" },
    },
  ],
};

function isFinitePositive(value: number): boolean {
  return Number.isFinite(value) && value > 0;
}

export function buildSimulationRequest(form: BeamFormState): SimulationRequest {
  return {
    schema_version: "1.0",
    model: {
      type: "beam_2d_euler_bernoulli",
      support_configuration: form.supportConfiguration,
      geometry: { length: { value: form.length, unit: "m" } },
      material: { young_modulus: { value: form.youngModulus, unit: "Pa" } },
      section: { second_moment_of_area: { value: form.secondMomentOfArea, unit: "m^4" } },
    },
    loads: form.loads.map((load) =>
      load.type === "point_force"
        ? {
            id: load.id,
            type: "point_force" as const,
            magnitude: { value: load.magnitude.value, unit: "N" },
            position: { value: load.position.value, unit: "m" },
          }
        : {
            id: load.id,
            type: "uniformly_distributed_load" as const,
            magnitude: { value: load.magnitude.value, unit: "N/m" },
            start_position: { value: load.start_position.value, unit: "m" },
            end_position: { value: load.end_position.value, unit: "m" },
          },
    ),
  };
}

export function BeamLaboratory({ client }: BeamLaboratoryProps) {
  const defaultClient = useRef<SimulationApiClient | null>(null);
  if (!client && defaultClient.current === null) {
    defaultClient.current = new SimulationApiClient();
  }
  const apiClient = client ?? defaultClient.current!;

  const [form, setForm] = useState<BeamFormState>(INITIAL_STATE);
  const [requestState, setRequestState] = useState<RequestState<VisualizationData>>({ status: "idle" });
  const [businessError, setBusinessError] = useState<string | null>(null);

  const loadIssues = useMemo(() => validateBeamLoads(form.loads, form.length), [form.loads, form.length]);
  const formIssues: string[] = [];
  if (!isFinitePositive(form.length)) formIssues.push("La longueur L doit être un nombre fini strictement positif (m).");
  if (!isFinitePositive(form.youngModulus)) formIssues.push("Le module d’Young E doit être un nombre fini strictement positif (Pa).");
  if (!isFinitePositive(form.secondMomentOfArea)) formIssues.push("Le moment quadratique I doit être un nombre fini strictement positif (m^4).");
  const canSimulate = formIssues.length === 0 && loadIssues.length === 0 && requestState.status !== "loading";

  async function handleSimulate() {
    setBusinessError(null);
    const request = buildSimulationRequest(form);
    try {
      const result = await runWithState(() => apiClient.simulate(request), (state) => {
        if (state.status === "loading" || state.status === "error") {
          setRequestState(state.status === "loading" ? { status: "loading" } : { status: "error", error: state.error });
        }
      });
      if (result.status === "error") {
        setBusinessError(`${result.error.code} — ${result.error.message}`);
        setRequestState({ status: "idle" });
        return;
      }
      const mapped = mapSimulationResult(result);
      setRequestState({ status: "success", data: mapped });
    } catch (error) {
      const apiError = error instanceof ApiError ? error : new ApiError(error instanceof Error ? error.message : "Erreur inconnue.");
      setRequestState({ status: "error", error: apiError });
    }
  }

  const numericField = (label: string, value: number, unit: string, onCommit: (value: number) => void) => (
    <label className="flex flex-col gap-1.5">
      <span className="font-label text-[12.5px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
        {label} ({unit})
      </span>
      <input
        type="number"
        inputMode="decimal"
        step="any"
        value={Number.isFinite(value) ? value : ""}
        disabled={requestState.status === "loading"}
        aria-invalid={!isFinitePositive(value) || undefined}
        className="mvp-input"
        onChange={(event) => {
          const parsed = Number(event.currentTarget.value);
          onCommit(parsed);
        }}
      />
    </label>
  );

  return (
    <div className="flex flex-col gap-6">
      <section aria-labelledby="beam-form-title" className="mvp-surface p-6 flex flex-col gap-6">
        <div className="pb-4 border-b border-light-outline-variant dark:border-dark-outline-variant">
          <h2 id="beam-form-title" className="font-headline text-xl font-bold text-light-on-surface dark:text-dark-on-surface">
            Paramètres de la poutre
          </h2>
          <p className="mt-1 text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Unités SI uniquement : longueur en m, module d’Young en Pa, moment quadratique en m^4. Les charges positives sont descendantes.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {numericField("Longueur L", form.length, "m", (value) => setForm((current) => ({ ...current, length: value })))}
          {numericField("Module d’Young E", form.youngModulus, "Pa", (value) => setForm((current) => ({ ...current, youngModulus: value })))}
          {numericField("Moment quadratique I", form.secondMomentOfArea, "m^4", (value) => setForm((current) => ({ ...current, secondMomentOfArea: value })))}
        </div>

        <SupportSelector
          value={form.supportConfiguration}
          disabled={requestState.status === "loading"}
          onChange={(value) => setForm((current) => ({ ...current, supportConfiguration: value }))}
        />

        <LoadEditor
          beamLength={form.length}
          loads={form.loads}
          disabled={requestState.status === "loading"}
          onChange={(loads) => setForm((current) => ({ ...current, loads }))}
        />

        {formIssues.length > 0 ? (
          <div
            role="alert"
            className="p-3.5 rounded-md bg-light-error-container/70 dark:bg-dark-error-container/40 border border-light-error/40 dark:border-dark-error/40 text-light-on-error-container dark:text-dark-on-error-container text-[13px]"
          >
            <strong className="font-semibold">Vérifiez les paramètres :</strong>
            <ul className="mt-1.5 list-disc list-inside space-y-0.5">
              {formIssues.map((issue) => (
                <li key={issue}>{issue}</li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <button
            type="button"
            disabled={!canSimulate}
            onClick={() => void handleSimulate()}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[13.5px] font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 whitespace-nowrap cursor-pointer"
          >
            {requestState.status === "loading" ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <Play className="w-4 h-4" aria-hidden="true" />
            )}
            <span>{requestState.status === "loading" ? "Simulation en cours…" : "Lancer la simulation"}</span>
          </button>
          <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Le bouton appelle <code className="px-1 py-0.5 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high">POST /simulate</code> (contrat v1.0). En cas de refus métier ou
            d’indisponibilité du serveur, aucun résultat n’est affiché.
          </p>
        </div>
      </section>

      {requestState.status === "loading" ? (
        <p
          role="status"
          className="flex items-center gap-2.5 p-4 rounded-lg border border-light-primary/40 dark:border-dark-primary/40 bg-light-surface-container-low dark:bg-dark-surface-container-low text-[13.5px] text-light-primary dark:text-dark-primary"
        >
          <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
          <span>Simulation en cours, veuillez patienter…</span>
        </p>
      ) : null}

      {businessError ? (
        <div
          role="alert"
          className="p-4 rounded-lg bg-light-error-container/70 dark:bg-dark-error-container/40 border border-light-error/40 dark:border-dark-error/40 text-light-on-error-container dark:text-dark-on-error-container text-[13.5px]"
        >
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
            <div>
              <strong>Le moteur a refusé ce modèle :</strong> {businessError}
              <p className="mt-1 text-[12.5px] opacity-90">Aucun diagramme n’est affiché pour une erreur métier.</p>
            </div>
          </div>
        </div>
      ) : null}

      {requestState.status === "error" ? (
        <div
          role="alert"
          className="p-4 rounded-lg bg-light-error-container/70 dark:bg-dark-error-container/40 border border-light-error/40 dark:border-dark-error/40 text-light-on-error-container dark:text-dark-on-error-container text-[13.5px]"
        >
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
            <div>
              <strong>La simulation n’a pas pu aboutir :</strong> {requestState.error.message}
              {requestState.error.httpStatus ? <span> (HTTP {requestState.error.httpStatus})</span> : null}
              <p className="mt-1 text-[12.5px] opacity-90">
                Vérifiez que le backend est démarré et que l’endpoint <code>/simulate</code> est disponible, puis réessayez.
              </p>
            </div>
          </div>
        </div>
      ) : null}

      {requestState.status === "success" ? <BeamVisualizations data={requestState.data} /> : null}
    </div>
  );
}
