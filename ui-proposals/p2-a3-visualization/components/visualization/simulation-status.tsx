import type { SimulationResultError, SimulationResultOk } from "@/lib/simulation-types"

const ERROR_HINTS: Record<string, string> = {
  INVALID_GEOMETRY: "Vérifiez la longueur de la poutre : elle doit être strictement positive.",
  INVALID_LOAD: "Une charge est invalide ou placée hors de la poutre.",
  MISSING_MATERIAL: "Le module d'Young ou l'inertie de section est manquant ou non positif.",
  INSUFFICIENT_SUPPORTS: "Les appuis ne suffisent pas à rendre la structure stable.",
  UNSTABLE: "La structure est instable : aucun résultat n'est affiché.",
  SINGULAR: "Le système est singulier : aucun résultat n'est affiché.",
  INVALID_REQUEST: "La requête ne respecte pas le contrat SimulationRequest.",
  UNSUPPORTED_MODEL: "Ce modèle n'est pas pris en charge par le moteur actuel.",
}

/** status = "error": only the error is shown; no diagram, no partial value (contract §9.4). */
export function SimulationErrorPanel({ result }: { result: SimulationResultError }) {
  return (
    <section
      role="alert"
      aria-labelledby="sim-error-title"
      className="flex flex-col gap-4 rounded-lg bg-foreground p-6 text-background"
    >
      <div className="flex flex-wrap items-center gap-3">
        <span className="rounded bg-accent px-2 py-1 font-mono text-xs font-semibold text-accent-foreground">
          {result.error.code}
        </span>
        <h2 id="sim-error-title" className="text-base font-semibold text-balance">
          Simulation refusée par le moteur
        </h2>
      </div>
      <p className="max-w-prose text-sm leading-relaxed">{result.error.message}</p>
      {ERROR_HINTS[result.error.code] && (
        <p className="max-w-prose text-sm leading-relaxed text-background/70">{ERROR_HINTS[result.error.code]}</p>
      )}
      {result.error.details && (
        <dl className="flex flex-wrap gap-x-6 gap-y-1 font-mono text-xs text-background/70">
          {Object.entries(result.error.details).map(([key, value]) => (
            <div key={key} className="flex gap-2">
              <dt>{key}</dt>
              <dd className="text-background">{String(value)}</dd>
            </div>
          ))}
        </dl>
      )}
      <p className="text-xs text-background/60">
        Aucun diagramme ni aucune valeur partielle n&apos;est affiché pour une simulation en erreur.
      </p>
    </section>
  )
}

export function SimulationValidationBadge({ result }: { result: SimulationResultOk }) {
  const failed = result.validation.checks.filter((check) => !check.passed)
  const isWarning = result.validation.state === "numerical_warning"

  return (
    <section
      aria-label="Validation scientifique"
      className={`flex flex-col gap-2 rounded-lg border p-4 text-sm ${
        isWarning ? "border-accent/60 bg-accent/10" : "border-border bg-card"
      }`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`rounded px-2 py-0.5 font-mono text-xs font-semibold ${
            isWarning ? "bg-accent text-accent-foreground" : "bg-primary text-primary-foreground"
          }`}
        >
          {result.validation.state}
        </span>
        <span className="font-medium text-foreground">
          {isWarning
            ? "Résultat calculé avec avertissement numérique"
            : `Validation réussie (${result.validation.checks.length} contrôles)`}
        </span>
        <span className="ml-auto font-mono text-xs text-muted-foreground">
          {`${result.solver.method} · v${result.solver.version}`}
        </span>
      </div>
      {isWarning && (
        <ul className="flex flex-col gap-1 text-xs text-foreground">
          {failed.map((check) => (
            <li key={check.name} className="font-mono">
              {`${check.name} — non satisfait`}
              {check.tolerance !== undefined && ` (tolérance ${check.tolerance})`}
            </li>
          ))}
          {result.warnings.map((warning) => (
            <li key={warning}>{warning}</li>
          ))}
        </ul>
      )}
    </section>
  )
}
