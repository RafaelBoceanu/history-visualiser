export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t

export const clamp01 = (t: number): number => Math.min(1, Math.max(0, t))

export const clamp = (v: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, v))

/** Interpolate compass angles in degress the short way round. Result is in [0, 360) */
export function lerpAngle(a: number, b: number, t: number): number {
  const diff = ((((b - a) % 360) + 540) % 360) - 180
  return (((a + diff * t) % 360) + 360) % 360
}
