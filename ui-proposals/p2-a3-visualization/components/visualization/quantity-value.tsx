import { formatQuantity, type DisplaySystem, type Quantity } from "@/lib/units"

type QuantityValueProps = {
  siValue: number
  quantity: Quantity
  system: DisplaySystem
  className?: string
}

/** A number is never rendered without its unit. */
export function QuantityValue({ siValue, quantity, system, className }: QuantityValueProps) {
  const { text, unit } = formatQuantity(siValue, quantity, system)
  return (
    <span className={className}>
      <span className="font-mono tabular-nums">{text}</span>
      <span className="ml-1 font-mono text-muted-foreground">{unit}</span>
    </span>
  )
}
