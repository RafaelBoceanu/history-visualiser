export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t

export const clamp01 = (t: number): number => Math.min(1, Math.max(0, t))

export const clamp = (v: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, v))
