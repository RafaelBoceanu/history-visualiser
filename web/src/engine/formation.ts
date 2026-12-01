/** Anything with a centre, size and facing, such as a keyframe */
export interface Footprint {
  e: number
  n: number
  width: number
  depth: number
  /** Compass degress the unit faces: 0 = north, 90 = east */
  facing: number
}

/**
 * A point relative to the unit (across = metres to its right, forward = metres
 * ahead of its centre) in engine coordinates
 */
export function localToEngine(f: Footprint, across: number, forward: number) {
  const h = (f.facing * Math.PI) / 180
  const fwdE = Math.sin(h)
  const fwdN = Math.cos(h)
  const rightE = Math.cos(h)
  const rightN = -Math.sin(h)
  return {
    e: f.e + across * rightE + forward * fwdE,
    n: f.n + across * rightN + forward * fwdN,
  }
}

export interface DrapedGrid {
  cols: number
  rows: number
  /** e, n, elevation for each vertex. Row 0 is the front edge, column 0 the left end */
  points: Float32Array
}

export function gridFor(width: number, depth: number, step = 25) {
  return {
    cols: Math.max(1, Math.ceil(width / step)),
    rows: Math.max(1, Math.ceil(depth / step)),
  }
}

/** Write a draped footprint into an existing array, with no allocation */
export function drapeFootprintInto(
  f: Footprint,
  heightAt: (e: number, n: number) => number,
  cols: number,
  rows: number,
  out: Float32Array,
): Float32Array {
  let i = 0
  for (let r = 0; r <= rows; r++) {
    const forward = f.depth / 2 - (r / rows) * f.depth
    for (let c = 0; c <= cols; c++) {
      const across = -f.width / 2 + (c / cols) * f.width
      const p = localToEngine(f, across, forward)
      out[i++] = p.e
      out[i++] = p.n
      out[i++] = heightAt(p.e, p.n)
    }
  }
  return out
}

/** Sample a footprint on a grid so it can follow the terrain */
export function drapeFootprint(
  f: Footprint,
  heightAt: (e: number, n: number) => number,
  step = 25,
): DrapedGrid {
  const { cols, rows } = gridFor(f.width, f.depth, step)
  const points = drapeFootprintInto(
    f,
    heightAt,
    cols,
    rows,
    new Float32Array((cols + 1) * (rows + 1) * 3),
  )
  return { cols, rows, points }
}
