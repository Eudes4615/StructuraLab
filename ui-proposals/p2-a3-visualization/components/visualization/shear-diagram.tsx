"use client"

import type { SimulationResultOk } from "@/lib/simulation-types"
import type { DisplaySystem } from "@/lib/units"
import { InternalForceDiagram } from "./internal-force-diagram"

export type ShearDiagramProps = {
  result: SimulationResultOk
  length: number
  system: DisplaySystem
  showGrid?: boolean
  showExtrema?: boolean
}

export function ShearDiagram({ result, length, system, showGrid = true, showExtrema = true }: ShearDiagramProps) {
  return (
    <InternalForceDiagram
      title="Effort tranchant"
      symbol="V"
      quantity="force"
      series={result.diagrams.shear_force}
      extremum={result.extrema.max_abs_shear}
      length={length}
      system={system}
      showGrid={showGrid}
      showExtrema={showExtrema}
      signConvention="V > 0 : face droite du tronçon gauche · sauts tracés verticalement"
    />
  )
}
