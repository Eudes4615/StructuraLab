"use client"

import { useState } from "react"
import { SimulationVisualizationPanel } from "@/components/visualization/simulation-visualization-panel"
import { DEMO_CASES } from "@/lib/fixtures"

export function CaseExplorer() {
  const [activeKey, setActiveKey] = useState(DEMO_CASES[0].key)
  const active = DEMO_CASES.find((c) => c.key === activeKey) ?? DEMO_CASES[0]

  return (
    <div className="flex flex-col gap-5">
      <div role="tablist" aria-label="Cas de démonstration" className="flex flex-wrap gap-2">
        {DEMO_CASES.map((demo) => {
          const selected = demo.key === activeKey
          return (
            <button
              key={demo.key}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls="case-panel"
              onClick={() => setActiveKey(demo.key)}
              className={`flex flex-col items-start gap-0.5 rounded-md border px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                selected
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-card text-foreground hover:border-foreground/40"
              }`}
            >
              <span className="font-mono text-xs font-semibold">{demo.label}</span>
              <span className={`text-xs ${selected ? "text-background/70" : "text-muted-foreground"}`}>
                {demo.description}
              </span>
            </button>
          )
        })}
      </div>

      <div id="case-panel" role="tabpanel" aria-label={active.description} className="flex flex-col gap-3">
        <p className="font-mono text-xs text-muted-foreground">
          {`simulation_id = ${active.result.simulation_id} · L = ${active.beam.length} m · ${active.beam.supportConfiguration} · source : ${active.provenance.generator} v${active.provenance.solver_version}`}
        </p>
        <SimulationVisualizationPanel
          key={active.key}
          result={active.result}
          beam={active.beam}
          expectedSimulationId={active.result.simulation_id}
        />
      </div>
    </div>
  )
}
