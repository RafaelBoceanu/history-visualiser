import type { Estimate } from '../schema/scenario'

const roundMen = (x: number) =>
  x >= 1000 ? Math.round(x / 100) * 100 : Math.round(x)
const fmt = (x: number) => roundMen(x).toLocaleString('en-GB')

/** Current strength from an estimate and the remaining fraction, with its range if known */
export function formatStrength(estimate: Estimate, fraction: number): string {
  const best = fmt(estimate.best * fraction)
  if (estimate.min === undefined && estimate.max === undefined) return best
  const lo = fmt((estimate.min ?? estimate.best) * fraction)
  const hi = fmt((estimate.max ?? estimate.best) * fraction)
  return `${best} (${lo} to ${hi})`
}

/** Battle time as h:mm:ss */
export function formatClock(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const pad = (x: number) => String(x).padStart(2, '0')
  return `${h}:${pad(m)}:${pad(s % 60)}`
}
