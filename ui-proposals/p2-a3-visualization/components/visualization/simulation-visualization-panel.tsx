"use client"

import { useState } from "react"
import { autoAmplification } from "@/lib/amplification"
import { isFiniteSeries } from "@/lib/series"
import type { BeamContext, SimulationResult } from "@/lib/simulation-types"
import { DeflectionView } from "./deflection-view"
import { MomentDiagram } from "./moment-diagram"
import { ShearDiagram } from "./shear-diagram"
import { SimulationErrorPanel, SimulationValidationBadge } from "./simulation-status"
import { VisualizationControls, type VisualizationSettings } from "./visualization-controls"

export type SimulationVisualizationPanelProps = {
  result: SimulationResult
  beam: BeamContext
  /** When provided, a result for another simulation_id is refused (stale response guard). */
  expectedSimulationId?: string
}

const DEFAULT_SETTINGS: VisualizationSettings = {
  system: "engineering",
  amplificationMode: "auto",
  manualFactor: 100,
  showGrid: true,
  showExtrema: true,
}

function Notice({ children }: { children: React.ReactNode }) {
  return (
    <p role="alert" className="rounded-lg border border-border bg-card p-4 text-sm text-foreground">
      {children}
    </p>
  )
}

export function SimulationVisualizationPanel({ result, beam, expectedSimulationId }: SimulationVisualizationPanelProps) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS)

  if (expectedSimulationId && result.simulation_id !== expectedSimulationId) {
    return <Notice>Résultat ignoré : il ne correspond pas à la simulation en cours.</Notice>
  }

  if (result.schema_version !== "1.0") {
    return <Notice>{`Version de schéma non prise en charge : ${result.schema_version}.`}</Notice>
  }

  if (result.status === "error") {
    return <SimulationErrorPanel result={result} />
  }

  const { shear_force, bending_moment, deflection } = result.diagrams
  if (!isFiniteSeries(shear_force) || !isFiniteSeries(bending_moment) || !isFiniteSeries(deflection)) {
    return <Notice>Le résultat contient des valeurs non finies : aucun diagramme n&apos;est tracé.</Notice>
  }

  const autoFactor = autoAmplification(result.extrema.max_abs_deflection.value, beam.length)
  const factor = settings.amplificationMode === "auto" ? autoFactor : settings.manualFactor

  return (
    <div className="flex flex-col gap-4">
      <SimulationValidationBadge result={result} />
      <VisualizationControls settings={settings} autoFactor={autoFactor} onChange={setSettings} />
      <DeflectionView
        result={result}
        beam={beam}
        system={settings.system}
        amplification={factor}
        amplificationMode={settings.amplificationMode}
        showExtrema={settings.showExtrema}
      />
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <ShearDiagram
          result={result}
          length={beam.length}
          system={settings.system}
          showGrid={settings.showGrid}
          showExtrema={settings.showExtrema}
        />
        <MomentDiagram
          result={result}
          length={beam.length}
          system={settings.system}
          showGrid={settings.showGrid}
          showExtrema={settings.showExtrema}
        />
      </div>
    </div>
  )
}
