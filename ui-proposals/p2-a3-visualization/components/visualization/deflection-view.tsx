"use client"

import { useId, useMemo } from "react"
import { useElementWidth } from "@/hooks/use-element-width"
import type { BeamContext, SimulationResultOk } from "@/lib/simulation-types"
import { formatNumber, linearScale, niceTicks, type DisplaySystem } from "@/lib/units"
import { AmplificationIndicator } from "./amplification-indicator"
import { DiagramLegend } from "./diagram-legend"
import { QuantityValue } from "./quantity-value"

export type DeflectionViewProps = {
  result: SimulationResultOk
  beam: BeamContext
  system: DisplaySystem
  amplification: number
  amplificationMode: "auto" | "manual"
  showExtrema?: boolean
}

const MARGIN = { top: 28, right: 28, bottom: 64, left: 28 }
const MAX_DRAW_HEIGHT = 220

/**
 * Horizontal and vertical axes share one metre-to-pixel scale, so the undeformed beam
 * is drawn with its true proportions and only the deflection is multiplied by `amplification`.
 * Contract: v > 0 is downward, which matches the SVG y-axis.
 */
export function DeflectionView({
  result,
  beam,
  system,
  amplification,
  amplificationMode,
  showExtrema = true,
}: DeflectionViewProps) {
  const { ref, width } = useElementWidth<HTMLDivElement>()
  const titleId = useId()
  const clipId = useId()
  const series = result.diagrams.deflection
  const extremum = result.extrema.max_abs_deflection

  const layout = useMemo(() => {
    const plotWidth = Math.max(width - MARGIN.left - MARGIN.right, 120)
    const pxPerMetre = plotWidth / beam.length
    const amplifiedMaxPx = extremum.value * amplification * pxPerMetre
    const drawHeight = Math.min(Math.max(amplifiedMaxPx + 24, 72), MAX_DRAW_HEIGHT)
    const clipped = amplifiedMaxPx + 12 > MAX_DRAW_HEIGHT
    const baselineY = MARGIN.top + 12
    const height = baselineY + drawHeight + MARGIN.bottom
    const x = linearScale([0, beam.length], [MARGIN.left, MARGIN.left + plotWidth])
    const y = (v: number) => baselineY + v * amplification * pxPerMetre
    const deformed = series.map((p, i) => `${i === 0 ? "M" : "L"}${x(p.x.value).toFixed(2)},${y(p.value).toFixed(2)}`).join(" ")
    const xTicks = niceTicks(0, beam.length, width < 480 ? 4 : 8).filter((t) => t >= 0 && t <= beam.length + 1e-9)
    return { x, y, baselineY, height, deformed, clipped, xTicks, drawBottom: baselineY + drawHeight }
  }, [width, beam.length, extremum.value, amplification, series])

  const { x, y, baselineY, height, deformed, clipped, xTicks, drawBottom } = layout
  const supportY = baselineY + 3
  const extremumX = x(extremum.position.value)
  const extremumSample = series.find((p) => Math.abs(p.x.value - extremum.position.value) < 1e-9)
  const extremumY = y(extremumSample ? extremumSample.value : extremum.value)

  return (
    <figure className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4" aria-labelledby={titleId}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <figcaption id={titleId} className="font-sans text-sm font-semibold text-foreground">
            Déformée
            <span className="ml-2 font-mono text-xs font-normal text-muted-foreground">v(x)</span>
          </figcaption>
          <p className="text-xs text-muted-foreground">v {">"} 0 vers le bas · géométrie à l&apos;échelle réelle</p>
        </div>
        <AmplificationIndicator factor={amplification} mode={amplificationMode} />
      </div>

      <div ref={ref} className="w-full">
        <svg
          width={width}
          height={height}
          role="img"
          aria-label={`Déformée amplifiée ${amplification} fois sur une poutre de ${formatNumber(beam.length)} m. Flèche maximale réelle ${formatNumber(extremum.value * 1e3)} mm à x = ${formatNumber(extremum.position.value)} m.`}
        >
          <defs>
            <clipPath id={clipId}>
              <rect x={0} y={0} width={width} height={drawBottom} />
            </clipPath>
            <pattern id={`${clipId}-hatch`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="6" className="stroke-foreground" strokeWidth="1.25" />
            </pattern>
          </defs>

          <g aria-hidden="true" className="font-mono text-[11px]">
            {xTicks.map((t) => (
              <g key={t}>
                <line x1={x(t)} x2={x(t)} y1={height - 34} y2={height - 30} className="stroke-muted-foreground" />
                <text x={x(t)} y={height - 18} textAnchor="middle" className="fill-muted-foreground">
                  {formatNumber(t)}
                </text>
              </g>
            ))}
            <line x1={x(0)} x2={x(beam.length)} y1={height - 34} y2={height - 34} className="stroke-muted-foreground" />
            <text x={x(beam.length)} y={height - 4} textAnchor="end" className="fill-foreground">
              x [m]
            </text>
          </g>

          <line
            x1={x(0)}
            x2={x(beam.length)}
            y1={baselineY}
            y2={baselineY}
            className="stroke-foreground"
            strokeWidth={4}
            strokeLinecap="square"
          />

          {beam.supportConfiguration === "simply_supported" ? (
            <g aria-hidden="true">
              {[0, beam.length].map((pos) => (
                <g key={pos}>
                  <path
                    d={`M${x(pos)},${supportY} l-8,14 h16 Z`}
                    className="fill-background stroke-foreground"
                    strokeWidth={1.5}
                  />
                  <line x1={x(pos) - 11} x2={x(pos) + 11} y1={supportY + 17} y2={supportY + 17} className="stroke-foreground" strokeWidth={1.5} />
                </g>
              ))}
            </g>
          ) : (
            <g aria-hidden="true">
              <rect x={x(0) - 12} y={baselineY - 22} width={10} height={44} fill={`url(#${clipId}-hatch)`} />
              <line x1={x(0) - 2} x2={x(0) - 2} y1={baselineY - 22} y2={baselineY + 22} className="stroke-foreground" strokeWidth={2} />
            </g>
          )}

          <g clipPath={`url(#${clipId})`}>
            <path
              d={deformed}
              className="fill-none stroke-accent"
              strokeWidth={2.5}
              strokeDasharray="7 4"
              strokeLinejoin="round"
            />
          </g>

          {showExtrema && !clipped && (
            <g aria-hidden="true">
              <line x1={extremumX} x2={extremumX} y1={baselineY} y2={extremumY} className="stroke-accent/70" strokeDasharray="2 3" />
              <circle cx={extremumX} cy={extremumY} r={4.5} className="fill-accent stroke-background" strokeWidth={1.5} />
            </g>
          )}
        </svg>
      </div>

      {clipped && (
        <p role="alert" className="rounded-md border border-accent/60 bg-accent/10 px-3 py-2 text-xs text-foreground">
          Avec ce facteur, la déformée dépasse la zone d&apos;affichage et est tronquée. Réduisez le facteur
          d&apos;amplification pour la voir entièrement. Les valeurs numériques ne sont pas affectées.
        </p>
      )}

      <dl className="grid grid-cols-1 gap-x-6 gap-y-2 border-t border-border pt-3 text-xs sm:grid-cols-3">
        <div className="flex flex-col gap-0.5">
          <dt className="text-muted-foreground">Flèche max. |v| (valeur réelle)</dt>
          <dd className="font-semibold text-foreground">
            <QuantityValue siValue={extremum.value} quantity="deflection" system={system} />
          </dd>
        </div>
        <div className="flex flex-col gap-0.5">
          <dt className="text-muted-foreground">Position</dt>
          <dd className="text-foreground">
            <QuantityValue siValue={extremum.position.value} quantity="length" system={system} />
          </dd>
        </div>
        <div className="flex flex-col gap-0.5">
          <dt className="text-muted-foreground">Réactions d&apos;appui</dt>
          <dd className="flex flex-col text-foreground">
            {result.reactions.map((r) => (
              <span key={`${r.support_id}-${r.component}`}>
                <span className="text-muted-foreground">{`${r.support_id} · ${r.component === "moment" ? "M" : "R"} = `}</span>
                <QuantityValue siValue={r.value} quantity={r.unit === "N" ? "force" : "moment"} system={system} />
              </span>
            ))}
          </dd>
        </div>
      </dl>

      <DiagramLegend
        items={[
          { swatch: "geometry", label: "Géométrie réelle, non déformée" },
          { swatch: "line-dashed", label: `Déformée amplifiée ×${new Intl.NumberFormat("fr-FR").format(amplification)}` },
          ...(showExtrema ? [{ swatch: "marker" as const, label: "Flèche maximale déclarée par le moteur" }] : []),
        ]}
      />
    </figure>
  )
}
