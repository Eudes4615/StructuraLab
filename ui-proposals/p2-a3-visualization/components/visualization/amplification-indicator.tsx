import { formatFactor } from "@/lib/amplification"

type AmplificationIndicatorProps = {
  factor: number
  mode: "auto" | "manual"
}

export function AmplificationIndicator({ factor, mode }: AmplificationIndicatorProps) {
  const isTrueScale = factor === 1
  return (
    <div
      role="status"
      aria-live="polite"
      className="inline-flex items-stretch overflow-hidden rounded-md border border-accent/60 text-xs"
    >
      <span className="flex items-center bg-accent px-2.5 py-1.5 font-mono text-sm font-semibold text-accent-foreground">
        {formatFactor(factor)}
      </span>
      <span className="flex flex-col justify-center bg-accent/10 px-2.5 py-1 leading-snug text-foreground">
        <span className="font-medium">
          {isTrueScale ? "Déformée à l'échelle réelle" : "Déformée amplifiée — échelle non réelle"}
        </span>
        <span className="text-muted-foreground">
          {isTrueScale
            ? "1 mm réel = 1 mm affiché"
            : `1 mm réel ↔ ${new Intl.NumberFormat("fr-FR").format(factor)} mm affichés · ${mode === "auto" ? "automatique" : "manuel"}`}
        </span>
      </span>
    </div>
  )
}
