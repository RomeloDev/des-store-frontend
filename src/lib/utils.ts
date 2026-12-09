export { cn } from "cn"

const pesoFormatter = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
})

/** Format a numeric or decimal-string amount in Philippine Pesos. */
export function formatPeso(amount: string | number): string {
  const numeric = typeof amount === 'number' ? amount : Number(amount)
  if (!Number.isFinite(numeric)) return '₱0.00'
  return pesoFormatter.format(numeric)
}
