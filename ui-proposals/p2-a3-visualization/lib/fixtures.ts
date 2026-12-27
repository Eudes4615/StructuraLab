import c01 from "@/fixtures/c-01.json"
import c02 from "@/fixtures/c-02.json"
import errInvalidGeometry from "@/fixtures/err-invalid-geometry.json"
import ss01 from "@/fixtures/ss-01.json"
import ss02 from "@/fixtures/ss-02.json"
import type { BeamContext, SimulationResult } from "./simulation-types"

/** Fixtures produced by scripts/generate_fixtures.py from scientific_engine.analytical.solve. */
type FixtureFile = {
  request: {
    simulation_id: string
    model: { support_configuration: string; geometry: { length: { value: number } } }
    loads: Array<{ type: string }>
  }
  result: unknown
  provenance: { generator: string; solver_version: string }
}

export type DemoCase = {
  key: string
  label: string
  description: string
  beam: BeamContext
  result: SimulationResult
  provenance: FixtureFile["provenance"]
}

function toCase(key: string, label: string, description: string, file: FixtureFile): DemoCase {
  return {
    key,
    label,
    description,
    beam: {
      length: file.request.model.geometry.length.value,
      supportConfiguration: file.request.model.support_configuration as BeamContext["supportConfiguration"],
    },
    result: file.result as SimulationResult,
    provenance: file.provenance,
  }
}

export const DEMO_CASES: DemoCase[] = [
  toCase("ss-01", "SS-01", "Appuis simples · charge ponctuelle 12 kN à mi-portée", ss01),
  toCase("ss-02", "SS-02", "Appuis simples · charge répartie 5 kN/m", ss02),
  toCase("c-01", "C-01", "Console · charge ponctuelle 12 kN en bout", c01),
  toCase("c-02", "C-02", "Console · charge répartie 5 kN/m", c02),
  toCase("err", "Erreur", "Longueur négative → INVALID_GEOMETRY", errInvalidGeometry),
]
