export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t

export const clamp01 = (t: number): number => Math.min(1, Math.max(0, t))

export const clamp = (v: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, v))

/** Interpolate compass angles in degress the short way round. Result is in [0, 360) */
export function lerpAngle(a: number, b: number, t: number): number {
  const diff = ((((b - a) % 360) + 540) % 360) - 180
  return (((a + diff * t) % 360) + 360) % 360
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0))
  return t * t * (3 - 2 * t)
}

/**
 * Smallest rotation from axis a to axis b in degrees, where an axis and its
 * reverse count as the same. Result is in [-90, 90)
 */
export function axisDelta(a: number, b: number): number {
  return ((((b - a) % 180) + 270) % 180) - 90
}
