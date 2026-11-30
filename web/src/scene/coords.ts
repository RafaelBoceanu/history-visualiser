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
