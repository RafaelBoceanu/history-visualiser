import { clamp, lerp } from './math'

export interface TerrainMeta {
  id: string
  gridSize: number
  sizeMetres: number
  minElevation: number
  maxElevation: number
}

/** Elevations in metres on a square grid. Row 0 is the north edge, column 0 is the west edge */
export interface Heightfield extends TerrainMeta {
  heights: Float32Array
  spacing: number
}

export function decodeHeightfield(
  buffer: ArrayBuffer,
  meta: TerrainMeta,
): Heightfield {
  if (meta.gridSize < 2) throw new Error('gridSize must be at least 2')
  const count = meta.gridSize * meta.gridSize
  if (buffer.byteLength !== count * 2) {
    throw new Error(
      `Expected ${count * 2} bytes of terrain, got ${buffer.byteLength}`,
    )
  }
  const view = new DataView(buffer)
  const span = meta.maxElevation - meta.minElevation
  const heights = new Float32Array(count)
  for (let i = 0; i < count; i++) {
    heights[i] =
      meta.minElevation + (view.getUint16(i * 2, true) / 65535) * span
  }
  return { ...meta, heights, spacing: meta.sizeMetres / (meta.gridSize - 1) }
}

/**
 * Height in metres at a point given in metres east (e) and north (n) of the anchor.
 * Bilinear between grid samples, clamped to the edges.
 */
export function sampleHeight(hf: Heightfield, e: number, n: number): number {
  const last = hf.gridSize - 1
  const half = hf.sizeMetres / 2
  const col = clamp((e + half) / hf.spacing, 0, last)
  const row = clamp((half - n) / hf.spacing, 0, last)
  const c0 = Math.min(Math.floor(col), last - 1)
  const r0 = Math.min(Math.floor(row), last - 1)
  const h = (r: number, c: number) => hf.heights[r * hf.gridSize + c] ?? 0
  const top = lerp(h(r0, c0), h(r0, c0 + 1), col - c0)
  const bottom = lerp(h(r0 + 1, c0), h(r0 + 1, c0 + 1), col - c0)
  return lerp(top, bottom, row - r0)
}
