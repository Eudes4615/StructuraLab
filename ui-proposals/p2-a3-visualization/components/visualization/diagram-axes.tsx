import { formatNumber } from "@/lib/units"

type DiagramAxesProps = {
  width: number
  height: number
  margin: { top: number; right: number; bottom: number; left: number }
  xTicks: number[]
  yTicks: number[]
  xScale: (value: number) => number
  yScale: (value: number) => number
  /** Converts an SI tick value into the number printed on the axis. */
  yTickLabel: (siValue: number) => string
  xUnit: string
  yLabel: string
  showGrid: boolean
}

export function DiagramAxes({
  width,
  height,
  margin,
  xTicks,
  yTicks,
  xScale,
  yScale,
  yTickLabel,
  xUnit,
  yLabel,
  showGrid,
}: DiagramAxesProps) {
  const left = margin.left
  const right = width - margin.right
  const top = margin.top
  const bottom = height - margin.bottom
  const zeroY = yScale(0)

  return (
    <g aria-hidden="true" className="font-mono text-[11px]">
      {showGrid &&
        yTicks.map((tick) => (
          <line
            key={`gy-${tick}`}
            x1={left}
            x2={right}
            y1={yScale(tick)}
            y2={yScale(tick)}
            className="stroke-grid"
            strokeWidth={1}
          />
        ))}
      {showGrid &&
        xTicks.map((tick) => (
          <line
            key={`gx-${tick}`}
            x1={xScale(tick)}
            x2={xScale(tick)}
            y1={top}
            y2={bottom}
            className="stroke-grid"
            strokeWidth={1}
          />
        ))}

      <line x1={left} x2={left} y1={top} y2={bottom} className="stroke-muted-foreground" strokeWidth={1} />
      {yTicks.map((tick) => (
        <g key={`ty-${tick}`}>
          <line x1={left - 4} x2={left} y1={yScale(tick)} y2={yScale(tick)} className="stroke-muted-foreground" />
          <text x={left - 7} y={yScale(tick)} dy="0.32em" textAnchor="end" className="fill-muted-foreground">
            {yTickLabel(tick)}
          </text>
        </g>
      ))}

      <line x1={left} x2={right} y1={zeroY} y2={zeroY} className="stroke-foreground" strokeWidth={1.25} />
      {xTicks.map((tick) => (
        <g key={`tx-${tick}`}>
          <line x1={xScale(tick)} x2={xScale(tick)} y1={bottom} y2={bottom + 4} className="stroke-muted-foreground" />
          <text x={xScale(tick)} y={bottom + 16} textAnchor="middle" className="fill-muted-foreground">
            {formatNumber(tick)}
          </text>
        </g>
      ))}
      <line x1={left} x2={right} y1={bottom} y2={bottom} className="stroke-muted-foreground" strokeWidth={1} />

      <text x={right} y={bottom + 30} textAnchor="end" className="fill-foreground">
        {`x [${xUnit}]`}
      </text>
      <text x={left} y={top - 6} textAnchor="start" className="fill-foreground">
        {yLabel}
      </text>
    </g>
  )
}
