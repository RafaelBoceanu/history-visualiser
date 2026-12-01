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

/** Same as toWorld, but writes into an array instead of allocating one */
export function toWorldInto(
  out: Float32Array,
  offset: number,
  e: number,
  n: number,
  elevation: number,
  baseElevation: number,
  verticalScale: number,
): void {
  out[offset] = e
  out[offset + 1] = (elevation - baseElevation) * verticalScale
  out[offset + 2] = -n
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
