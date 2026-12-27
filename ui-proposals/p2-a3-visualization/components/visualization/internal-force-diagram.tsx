"use client"

import { useId, useMemo, useState, type KeyboardEvent, type PointerEvent } from "react"
import { useElementWidth } from "@/hooks/use-element-width"
import { toPlotVertices, valueRange, nearestSampleIndex } from "@/lib/series"
import type { Extremum, MomentSeries, ShearSeries } from "@/lib/simulation-types"
import { displayUnit, formatNumber, linearScale, niceTicks, type DisplaySystem } from "@/lib/units"
import { DiagramAxes } from "./diagram-axes"
import { DiagramLegend } from "./diagram-legend"
import { QuantityValue } from "./quantity-value"

export type InternalForceDiagramProps = {
  title: string
  symbol: "V" | "M"
  quantity: "force" | "moment"
  series: ShearSeries | MomentSeries
  extremum: Extremum<"N"> | Extremum<"N.m">
  /** Beam length L [m], taken from the SimulationRequest. */
  length: number
  system: DisplaySystem
  showGrid: boolean
  showExtrema: boolean
  signConvention: string
  height?: number
}

const MARGIN = { top: 22, right: 16, bottom: 40, left: 60 }

export function InternalForceDiagram({
  title,
  symbol,
  quantity,
  series,
  extremum,
  length,
  system,
  showGrid,
  showExtrema,
  signConvention,
  height = 240,
}: InternalForceDiagramProps) {
  const { ref, width } = useElementWidth<HTMLDivElement>()
  const titleId = useId()
  const clipId = useId()
  const [activeIndex, setActiveIndex] = useState<number | null>(null)

  const unit = displayUnit(quantity, system)
  const vertices = useMemo(() => toPlotVertices(series), [series])

  const { xScale, yScale, xTicks, yTicks, path, areaPath } = useMemo(() => {
    const [minSi, maxSi] = valueRange(vertices)
    const ticksDisplay = niceTicks(minSi * unit.factor, maxSi * unit.factor, 4)
    const yTicksSi = ticksDisplay.map((t) => t / unit.factor)
    const domainY: [number, number] = [Math.min(...yTicksSi), Math.max(...yTicksSi)]
    const x = linearScale([0, length], [MARGIN.left, width - MARGIN.right])
    const y = linearScale(domainY, [height - MARGIN.bottom, MARGIN.top])
    const line = vertices.map((v, i) => `${i === 0 ? "M" : "L"}${x(v.x).toFixed(2)},${y(v.y).toFixed(2)}`).join(" ")
    const first = vertices[0]
    const last = vertices[vertices.length - 1]
    const area = `M${x(first.x).toFixed(2)},${y(0).toFixed(2)} ${line.replace(/^M/, "L")} L${x(last.x).toFixed(2)},${y(0).toFixed(2)} Z`
    return {
      xScale: x,
      yScale: y,
      xTicks: niceTicks(0, length, width < 480 ? 4 : 8).filter((t) => t >= 0 && t <= length + 1e-9),
      yTicks: yTicksSi,
      path: line,
      areaPath: area,
    }
  }, [vertices, unit.factor, length, width, height])

  const extremumVertex = useMemo(() => {
    const atPosition = vertices.filter((v) => Math.abs(v.x - extremum.position.value) < 1e-9)
    const candidates = atPosition.length > 0 ? atPosition : vertices
    return candidates.reduce((best, v) => (Math.abs(v.y) > Math.abs(best.y) ? v : best), candidates[0])
  }, [vertices, extremum.position.value])

  const active = activeIndex !== null ? series[activeIndex] : null

  function handlePointer(event: PointerEvent<SVGSVGElement>) {
    const rect = event.currentTarget.getBoundingClientRect()
    const px = event.clientX - rect.left
    const xValue = ((px - MARGIN.left) / (width - MARGIN.left - MARGIN.right)) * length
    setActiveIndex(nearestSampleIndex(series, Math.min(Math.max(xValue, 0), length)))
  }

  function handleKey(event: KeyboardEvent<SVGSVGElement>) {
    const last = series.length - 1
    const current = activeIndex ?? 0
    const step = event.shiftKey ? 10 : 1
    let next: number | null = null
    if (event.key === "ArrowRight") next = Math.min(current + step, last)
    if (event.key === "ArrowLeft") next = Math.max(current - step, 0)
    if (event.key === "Home") next = 0
    if (event.key === "End") next = last
    if (event.key === "Escape") {
      setActiveIndex(null)
      return
    }
    if (next !== null) {
      event.preventDefault()
      setActiveIndex(next)
    }
  }

  return (
    <figure className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4" aria-labelledby={titleId}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <figcaption id={titleId} className="font-sans text-sm font-semibold text-foreground">
          {title}
          <span className="ml-2 font-mono text-xs font-normal text-muted-foreground">{`${symbol}(x) [${unit.label}]`}</span>
        </figcaption>
        <p className="text-xs text-muted-foreground">{signConvention}</p>
      </div>

      <div ref={ref} className="w-full">
        <svg
          width={width}
          height={height}
          role="img"
          aria-label={`${title}. Valeur absolue maximale ${formatNumber(extremum.value * unit.factor)} ${unit.label} à x = ${formatNumber(extremum.position.value)} m. Utilisez les flèches gauche et droite pour parcourir les échantillons.`}
          tabIndex={0}
          onPointerMove={handlePointer}
          onPointerDown={handlePointer}
          onPointerLeave={() => setActiveIndex(null)}
          onKeyDown={handleKey}
          onBlur={() => setActiveIndex(null)}
          className="touch-pan-y rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <defs>
            <clipPath id={clipId}>
              <rect x={MARGIN.left} y={MARGIN.top} width={width - MARGIN.left - MARGIN.right} height={height - MARGIN.top - MARGIN.bottom} />
            </clipPath>
          </defs>
          <DiagramAxes
            width={width}
            height={height}
            margin={MARGIN}
            xTicks={xTicks}
            yTicks={yTicks}
            xScale={xScale}
            yScale={yScale}
            yTickLabel={(si) => formatNumber(si * unit.factor, 3)}
            xUnit="m"
            yLabel={`${symbol} [${unit.label}]`}
            showGrid={showGrid}
          />
          <g clipPath={`url(#${clipId})`}>
            <path d={areaPath} className="fill-primary/15" />
            <path d={path} className="fill-none stroke-primary" strokeWidth={2} strokeLinejoin="round" />
          </g>

          {showExtrema && (
            <g aria-hidden="true">
              <circle
                cx={xScale(extremumVertex.x)}
                cy={yScale(extremumVertex.y)}
                r={4.5}
                className="fill-accent stroke-background"
                strokeWidth={1.5}
              />
            </g>
          )}

          {active && (
            <g aria-hidden="true">
              <line
                x1={xScale(active.x.value)}
                x2={xScale(active.x.value)}
                y1={MARGIN.top}
                y2={height - MARGIN.bottom}
                className="stroke-foreground/50"
                strokeDasharray="3 3"
              />
              {"left_value" in active ? (
                <>
                  <circle cx={xScale(active.x.value)} cy={yScale(active.left_value)} r={3.5} className="fill-foreground" />
                  <circle cx={xScale(active.x.value)} cy={yScale(active.right_value)} r={3.5} className="fill-foreground" />
                </>
              ) : (
                <circle cx={xScale(active.x.value)} cy={yScale(active.value)} r={3.5} className="fill-foreground" />
              )}
            </g>
          )}
        </svg>
      </div>

      <div className="flex min-h-10 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-border pt-3 text-xs">
        <div aria-live="polite" className="text-foreground">
          {active ? (
            <span className="flex flex-wrap gap-x-3">
              <span>
                <span className="text-muted-foreground">{"x = "}</span>
                <QuantityValue siValue={active.x.value} quantity="length" system={system} />
              </span>
              {"left_value" in active ? (
                <>
                  <span>
                    <span className="text-muted-foreground">{`${symbol}(x⁻) = `}</span>
                    <QuantityValue siValue={active.left_value} quantity={quantity} system={system} />
                  </span>
                  <span>
                    <span className="text-muted-foreground">{`${symbol}(x⁺) = `}</span>
                    <QuantityValue siValue={active.right_value} quantity={quantity} system={system} />
                  </span>
                </>
              ) : (
                <span>
                  <span className="text-muted-foreground">{`${symbol} = `}</span>
                  <QuantityValue siValue={active.value} quantity={quantity} system={system} />
                </span>
              )}
              <span className="text-muted-foreground">{`échantillon ${(activeIndex ?? 0) + 1}/${series.length}`}</span>
            </span>
          ) : (
            <span className="text-muted-foreground">Survolez ou parcourez au clavier pour lire un échantillon du moteur.</span>
          )}
        </div>
        {showExtrema && (
          <p className="text-foreground">
            <span className="text-muted-foreground">{`|${symbol}|max = `}</span>
            <QuantityValue siValue={extremum.value} quantity={quantity} system={system} className="font-semibold" />
            <span className="text-muted-foreground">{" à x = "}</span>
            <QuantityValue siValue={extremum.position.value} quantity="length" system={system} />
          </p>
        )}
      </div>

      <DiagramLegend
        items={[
          { swatch: "area", label: `${symbol}(x) — échantillons du moteur, non interpolés au-delà des points fournis` },
          ...(showExtrema ? [{ swatch: "marker" as const, label: "Extremum déclaré par SimulationResult.extrema" }] : []),
        ]}
      />
    </figure>
  )
}
