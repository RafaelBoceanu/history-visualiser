/** Engine (metres east, north elevation) to three.js (Y up, norht is -Z) */
export function toWorld(
  e: number,
  n: number,
  elevation: number,
  baseElevation: number,
  verticalScale: number,
): [number, number, number] {
  return [e, (elevation - baseElevation) * verticalScale, -n]
}

/** A direction or offset in engine axes (east, north, up) to three.js axes */
export function offsetToWorld(o: {
  e: number
  n: number
  up: number
}): [number, number, number] {
  return [o.e, o.up, -o.n]
}

/** three.js ground-plane position back to engine metres east and north */
export function fromWorld(x: number, z: number): { e: number; n: number } {
  return { e: x, n: -z }
}
