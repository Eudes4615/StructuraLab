import type { DeflectionSeries, MomentSeries, ShearSeries } from "./simulation-types"

/** A plotted vertex. `sampleIndex` points back to the contract series entry it came from. */
export type PlotVertex = {
  x: number
  y: number
  sampleIndex: number
  side?: "left" | "right"
}

/**
 * Converts a contract series into polyline vertices without interpolating anything.
 * A discontinuity point (`left_value`/`right_value`) becomes two vertices at the same x,
 * so the jump is drawn as a vertical segment instead of being smoothed away (contract §9.5).
 */
export function toPlotVertices(series: ShearSeries | MomentSeries | DeflectionSeries): PlotVertex[] {
  const vertices: PlotVertex[] = []
  series.forEach((point, sampleIndex) => {
    if ("left_value" in point) {
      vertices.push({ x: point.x.value, y: point.left_value, sampleIndex, side: "left" })
      vertices.push({ x: point.x.value, y: point.right_value, sampleIndex, side: "right" })
    } else {
      vertices.push({ x: point.x.value, y: point.value, sampleIndex })
    }
  })
  return vertices
}

export function valueRange(vertices: PlotVertex[]): [number, number] {
  let min = 0
  let max = 0
  for (const v of vertices) {
    if (v.y < min) min = v.y
    if (v.y > max) max = v.y
  }
  return [min, max]
}

export function nearestSampleIndex(series: { x: { value: number } }[], x: number): number {
  let best = 0
  let bestDistance = Number.POSITIVE_INFINITY
  series.forEach((point, index) => {
    const distance = Math.abs(point.x.value - x)
    if (distance < bestDistance) {
      bestDistance = distance
      best = index
    }
  })
  return best
}

export function isFiniteSeries(series: ShearSeries | MomentSeries | DeflectionSeries): boolean {
  return series.every((point) =>
    "left_value" in point
      ? Number.isFinite(point.left_value) && Number.isFinite(point.right_value) && Number.isFinite(point.x.value)
      : Number.isFinite(point.value) && Number.isFinite(point.x.value),
  )
}
