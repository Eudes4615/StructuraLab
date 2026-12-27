/**
 * The amplification factor is a purely visual scale applied to the deflection
 * when drawing the deformed shape. It never alters a displayed numeric value.
 */

export const AUTO_TARGET_RATIO = 0.12

const NICE_STEPS = [1, 2, 5]

/** Rounds down to 1, 2 or 5 × 10^n so the factor is easy to read aloud. */
export function niceFactor(raw: number): number {
  if (!Number.isFinite(raw) || raw <= 1) return 1
  const exponent = Math.floor(Math.log10(raw))
  const base = 10 ** exponent
  let best = base
  for (const step of NICE_STEPS) {
    if (step * base <= raw) best = step * base
  }
  return best
}

/** Factor so that max |v| is drawn at roughly `AUTO_TARGET_RATIO` of the beam length. */
export function autoAmplification(maxAbsDeflection: number, length: number): number {
  if (maxAbsDeflection <= 0 || length <= 0) return 1
  return niceFactor((AUTO_TARGET_RATIO * length) / maxAbsDeflection)
}

export const MANUAL_FACTORS = [1, 10, 50, 100, 200, 500, 1000, 2000, 5000] as const

export function formatFactor(factor: number): string {
  return `×${new Intl.NumberFormat("fr-FR").format(factor)}`
}
