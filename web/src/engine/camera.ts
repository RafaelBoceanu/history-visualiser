export interface View {
  e: number
  n: number
  distance: number
  /** Compass direction the camera looks towards: 0 = north, 90 = east */
  headingDeg: number
  /** Degrees below the horizon: 0 = level, 90 = straight down */
  pitchDeg: number
}

const toRad = (deg: number) => (deg * Math.PI) / 180

/** Camera position relative to its target, in engine axes (east, north, up) */
export function cameraOffset(
  distance: number,
  headingDeg: number,
  pitchDeg: number,
) {
  const h = toRad(headingDeg)
  const p = toRad(pitchDeg)
  const horizontal = distance * Math.cos(p)
  return {
    e: -Math.sin(h) * horizontal,
    n: -Math.cos(h) * horizontal,
    up: distance * Math.sin(p),
  }
}

export function overviewView(sizeMetres: number): View {
  return { e: 0, n: 0, distance: sizeMetres * 0.9, headingDeg: 0, pitchDeg: 50 }
}
