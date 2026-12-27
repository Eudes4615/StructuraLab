export type LegendSwatch = "area" | "line-solid" | "line-dashed" | "marker" | "geometry"

export type LegendItem = { swatch: LegendSwatch; label: string }

function Swatch({ kind }: { kind: LegendSwatch }) {
  return (
    <svg width="28" height="12" viewBox="0 0 28 12" aria-hidden="true" className="shrink-0">
      {kind === "area" && (
        <>
          <rect x="0" y="2" width="28" height="8" className="fill-primary/15" />
          <line x1="0" x2="28" y1="2" y2="2" className="stroke-primary" strokeWidth="2" />
        </>
      )}
      {kind === "line-solid" && <line x1="0" x2="28" y1="6" y2="6" className="stroke-primary" strokeWidth="2" />}
      {kind === "geometry" && <line x1="0" x2="28" y1="6" y2="6" className="stroke-foreground" strokeWidth="4" />}
      {kind === "line-dashed" && (
        <line x1="0" x2="28" y1="6" y2="6" className="stroke-accent" strokeWidth="2.5" strokeDasharray="5 3" />
      )}
      {kind === "marker" && <circle cx="14" cy="6" r="4" className="fill-accent stroke-background" strokeWidth="1.5" />}
    </svg>
  )
}

export function DiagramLegend({ items }: { items: LegendItem[] }) {
  return (
    <ul className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground" aria-label="Légende">
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-2">
          <Swatch kind={item.swatch} />
          <span>{item.label}</span>
        </li>
      ))}
    </ul>
  )
}
