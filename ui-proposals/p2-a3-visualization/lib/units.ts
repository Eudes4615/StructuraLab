/**
 * Display-only unit conversion. Engine values stay in SI (contract §1.1);
 * the factor and target unit are always shown next to the converted number.
 */

export type DisplaySystem = "si" | "engineering"

export type ContractUnit = "N" | "N.m" | "m"

type DisplayUnit = { label: string; factor: number }

const DISPLAY_UNITS: Record<DisplaySystem, Record<"force" | "moment" | "deflection" | "length", DisplayUnit>> = {
  si: {
    force: { label: "N", factor: 1 },
    moment: { label: "N·m", factor: 1 },
    deflection: { label: "m", factor: 1 },
    length: { label: "m", factor: 1 },
  },
  engineering: {
    force: { label: "kN", factor: 1e-3 },
    moment: { label: "kN·m", factor: 1e-3 },
    deflection: { label: "mm", factor: 1e3 },
    length: { label: "m", factor: 1 },
  },
}

export type Quantity = "force" | "moment" | "deflection" | "length"

export function displayUnit(quantity: Quantity, system: DisplaySystem): DisplayUnit {
  return DISPLAY_UNITS[system][quantity]
}

export function quantityForUnit(unit: ContractUnit, role: "deflection" | "length" = "length"): Quantity {
  if (unit === "N") return "force"
  if (unit === "N.m") return "moment"
  return role
}

export function formatNumber(value: number, maxSignificant = 4): string {
  if (value === 0) return "0"
  const abs = Math.abs(value)
  if (abs >= 1e6 || abs < 1e-3) {
    return value.toExponential(maxSignificant - 1)
  }
  return new Intl.NumberFormat("fr-FR", { maximumSignificantDigits: maxSignificant }).format(value)
}

export function formatQuantity(siValue: number, quantity: Quantity, system: DisplaySystem, maxSignificant = 4) {
  const unit = displayUnit(quantity, system)
  return { text: formatNumber(siValue * unit.factor, maxSignificant), unit: unit.label }
}

/** "Nice" ticks (1, 2, 5 × 10^n) covering [min, max]. */
export function niceTicks(min: number, max: number, targetCount = 5): number[] {
  if (min === max) {
    const pad = min === 0 ? 1 : Math.abs(min) * 0.5
    min -= pad
    max += pad
  }
  const rawStep = (max - min) / Math.max(targetCount, 1)
  const magnitude = 10 ** Math.floor(Math.log10(rawStep))
  const residual = rawStep / magnitude
  const step = (residual >= 5 ? 10 : residual >= 2 ? 5 : residual >= 1 ? 2 : 1) * magnitude
  const start = Math.floor(min / step) * step
  const end = Math.ceil(max / step) * step
  const ticks: number[] = []
  for (let t = start; t <= end + step / 2; t += step) {
    ticks.push(Math.abs(t) < step * 1e-9 ? 0 : t)
  }
  return ticks
}

export function linearScale(domain: [number, number], range: [number, number]) {
  const [d0, d1] = domain
  const [r0, r1] = range
  const span = d1 - d0 || 1
  return (value: number) => r0 + ((value - d0) / span) * (r1 - r0)
}
