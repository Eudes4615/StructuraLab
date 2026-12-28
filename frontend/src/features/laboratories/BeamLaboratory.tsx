import { useMemo, useRef, useState } from "react";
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
 *
 * - Formulaire longueur / E / I en unités SI, configuration d'appuis canonique
 *   v1.0 (`simply_supported` = pin + roller, `cantilever` = fixed + libre) et
 *   éditeur de charges ajoutables/supprimables réutilisé depuis `components/`.
 * - Appel typé via `SimulationApiClient` ; états loading/error/success via
 *   `runWithState`. Une erreur métier renvoyée en HTTP 200 (`status: "error"`)
 *   est affichée comme erreur et ne produit aucun diagramme.
 * - Les endpoints restent la responsabilité du responsable principal (OpenCode) :
 *   tant que `/simulate` n'est pas implémenté côté backend, l'interface affiche
 *   l'erreur réseau/HTTP correspondante sans inventer de résultat.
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
    <label style={{ display: "block", marginBlock: "0.5rem" }}>
      {label} ({unit}){" "}
      <input
        type="number"
        inputMode="decimal"
        step="any"
        value={Number.isFinite(value) ? value : ""}
        disabled={requestState.status === "loading"}
        aria-invalid={!isFinitePositive(value) || undefined}
        onChange={(event) => {
          const parsed = Number(event.currentTarget.value);
          onCommit(parsed);
        }}
      />
    </label>
  );

  return (
    <div>
      <section aria-labelledby="beam-form-title">
        <h2 id="beam-form-title">Paramètres de la poutre</h2>
        <p>Unités SI uniquement : longueur en m, module d’Young en Pa, moment quadratique en m^4. Les charges positives sont descendantes.</p>

        {numericField("Longueur L", form.length, "m", (value) => setForm((current) => ({ ...current, length: value })))}
        {numericField("Module d’Young E", form.youngModulus, "Pa", (value) => setForm((current) => ({ ...current, youngModulus: value })))}
        {numericField("Moment quadratique I", form.secondMomentOfArea, "m^4", (value) => setForm((current) => ({ ...current, secondMomentOfArea: value })))}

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
          <div role="alert">
            <strong>Vérifiez les paramètres :</strong>
            <ul>{formIssues.map((issue) => <li key={issue}>{issue}</li>)}</ul>
          </div>
        ) : null}

        <button type="button" disabled={!canSimulate} onClick={() => void handleSimulate()}>
          {requestState.status === "loading" ? "Simulation en cours…" : "Lancer la simulation"}
        </button>
        <p>
          Le bouton appelle <code>POST /simulate</code> (contrat v1.0). Tant que l’endpoint n’est pas
          implémenté par le responsable principal, le serveur peut refuser la requête : aucun résultat
          n’est alors affiché.
        </p>
      </section>

      {requestState.status === "loading" ? <p role="status">Simulation en cours, veuillez patienter…</p> : null}

      {businessError ? (
        <div role="alert">
          <strong>Le moteur a refusé ce modèle :</strong> {businessError}
          <p>Aucun diagramme n’est affiché pour une erreur métier.</p>
        </div>
      ) : null}

      {requestState.status === "error" ? (
        <div role="alert">
          <strong>La simulation n’a pas pu aboutir :</strong> {requestState.error.message}
          {requestState.error.httpStatus ? <span> (HTTP {requestState.error.httpStatus})</span> : null}
          <p>Vérifiez que le backend est démarré et que l’endpoint <code>/simulate</code> est disponible, puis réessayez.</p>
        </div>
      ) : null}

      {requestState.status === "success" ? <BeamVisualizations data={requestState.data} /> : null}
    </div>
  );
}
