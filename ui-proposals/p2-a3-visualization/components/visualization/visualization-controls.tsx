"use client"

import { useId } from "react"
import { MANUAL_FACTORS, formatFactor } from "@/lib/amplification"
import type { DisplaySystem } from "@/lib/units"

export type VisualizationSettings = {
  system: DisplaySystem
  amplificationMode: "auto" | "manual"
  manualFactor: number
  showGrid: boolean
  showExtrema: boolean
}

type VisualizationControlsProps = {
  settings: VisualizationSettings
  autoFactor: number
  onChange: (next: VisualizationSettings) => void
}

function Segmented<T extends string>({
  legend,
  value,
  options,
  onChange,
}: {
  legend: string
  value: T
  options: { value: T; label: string }[]
  onChange: (value: T) => void
}) {
  const name = useId()
  return (
    <fieldset className="flex flex-col gap-1.5">
      <legend className="mb-1.5 text-xs font-medium text-muted-foreground">{legend}</legend>
      <div className="inline-flex rounded-md border border-border bg-background p-0.5">
        {options.map((option) => (
          <label
            key={option.value}
            className="cursor-pointer rounded px-3 py-1.5 text-xs text-muted-foreground has-[:checked]:bg-foreground has-[:checked]:text-background has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring"
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export function VisualizationControls({ settings, autoFactor, onChange }: VisualizationControlsProps) {
  const factorId = useId()
  const update = (patch: Partial<VisualizationSettings>) => onChange({ ...settings, ...patch })

  return (
    <div className="flex flex-wrap items-end gap-x-6 gap-y-4 rounded-lg border border-border bg-card p-4">
      <Segmented
        legend="Unités d'affichage"
        value={settings.system}
        options={[
          { value: "engineering", label: "kN · kN·m · mm" },
          { value: "si", label: "SI (N · N·m · m)" },
        ]}
        onChange={(system) => update({ system })}
      />

      <Segmented
        legend="Amplification de la déformée"
        value={settings.amplificationMode}
        options={[
          { value: "auto", label: `Auto ${formatFactor(autoFactor)}` },
          { value: "manual", label: "Manuel" },
        ]}
        onChange={(amplificationMode) => update({ amplificationMode })}
      />

      <div className="flex flex-col gap-1.5">
        <label htmlFor={factorId} className="text-xs font-medium text-muted-foreground">
          Facteur manuel
        </label>
        <select
          id={factorId}
          value={settings.manualFactor}
          disabled={settings.amplificationMode !== "manual"}
          onChange={(event) => update({ manualFactor: Number(event.target.value) })}
          className="h-8 rounded-md border border-border bg-background px-2 font-mono text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
        >
          {MANUAL_FACTORS.map((factor) => (
            <option key={factor} value={factor}>
              {formatFactor(factor)}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-2 text-xs text-foreground">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={settings.showGrid}
            onChange={(event) => update({ showGrid: event.target.checked })}
            className="size-4 accent-primary"
          />
          Grille
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={settings.showExtrema}
            onChange={(event) => update({ showExtrema: event.target.checked })}
            className="size-4 accent-primary"
          />
          Extrema
        </label>
      </div>
    </div>
  )
}
