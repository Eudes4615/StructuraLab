"use client"

import type { SimulationResultOk } from "@/lib/simulation-types"
import type { DisplaySystem } from "@/lib/units"
import { InternalForceDiagram } from "./internal-force-diagram"

export type MomentDiagramProps = {
  result: SimulationResultOk
  length: number
  system: DisplaySystem
  showGrid?: boolean
  showExtrema?: boolean
}

export function MomentDiagram({ result, length, system, showGrid = true, showExtrema = true }: MomentDiagramProps) {
  return (
    <InternalForceDiagram
      title="Moment fléchissant"
      symbol="M"
      quantity="moment"
      series={result.diagrams.bending_moment}
      extremum={result.extrema.max_abs_moment}
      length={length}
      system={system}
      showGrid={showGrid}
      showExtrema={showExtrema}
      signConvention="M > 0 : flexion sagissante (fibre inférieure tendue), tracé vers le haut"
    />
  )
}
