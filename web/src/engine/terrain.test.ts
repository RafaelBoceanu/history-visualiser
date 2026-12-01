import { describe, expect, it } from 'vitest'
import {
  decodeHeightfield,
  sampleHeight,
  type Heightfield,
  featherEdges,
} from './terrain'

function makeField(
  gridSize: number,
  sizeMetres: number,
  f: (e: number, n: number) => number,
): Heightfield {
  const spacing = sizeMetres / (gridSize - 1)
  const half = sizeMetres / 2
  const heights = new Float32Array(gridSize * gridSize)
  for (let r = 0; r < gridSize; r++) {
    for (let c = 0; c < gridSize; c++) {
      heights[r * gridSize + c] = f(-half + c * spacing, half - r * spacing)
    }
  }
  return {
    id: 'test',
    gridSize,
    sizeMetres,
    minElevation: 0,
    maxElevation: 0,
    heights,
    spacing,
  }
}

describe('sampleHeight', () => {
  it('returns the height of a flat field anywhere', () => {
    const hf = makeField(5, 1000, () => 42)
    expect(sampleHeight(hf, 123, -321)).toBeCloseTo(42)
  })

  it('reproduces a sloping plane exactly between samples', () => {
    const plane = (e: number, n: number) => 100 + 0.5 * e - 0.25 * n
    const hf = makeField(9, 2000, plane)
    for (const [e, n] of [
      [0, 0],
      [123.4, -567.8],
      [-999, 999],
    ] as const) {
      expect(sampleHeight(hf, e, n)).toBeCloseTo(plane(e, n), 2)
    }
  })

  it('has north at the top of the grid', () => {
    const hf = makeField(9, 2000, (_e, n) => n)
    expect(sampleHeight(hf, 0, 400)).toBeCloseTo(400, 2)
  })

  it('clamps points outside the terrain to the edge', () => {
    const hf = makeField(9, 2000, (e) => e)
    expect(sampleHeight(hf, 5000, 0)).toBeCloseTo(1000, 2)
  })
})

describe('decodeHeightfield', () => {
  it('maps 0 and 65535 to the elevation range', () => {
    const buffer = new ArrayBuffer(2 * 4)
    const view = new DataView(buffer)
    view.setUint16(0, 0, true)
    view.setUint16(2, 65535, true)
    view.setUint16(4, 32768, true)
    view.setUint16(6, 0, true)
    const meta = {
      id: 't',
      gridSize: 2,
      sizeMetres: 100,
      minElevation: 10,
      maxElevation: 20,
    }
    const hf = decodeHeightfield(buffer, meta)
    expect(hf.heights[0]).toBeCloseTo(10)
    expect(hf.heights[1]).toBeCloseTo(20)
    expect(hf.heights[2]).toBeCloseTo(15, 3)
  })

  it('rejects a file of the wrong size', () => {
    const meta = {
      id: 't',
      gridSize: 3,
      sizeMetres: 100,
      minElevation: 0,
      maxElevation: 1,
    }
    expect(() => decodeHeightfield(new ArrayBuffer(4), meta)).toThrow(
      'Expected 18 bytes',
    )
  })
})

describe('featherEdges', () => {
  // 41 x 41 grid over 4km: one sample every 100m, all at 100 m elevation, minimum 0
  const field = () => makeField(41, 4000, () => 100)

  it('brings the edge down to the minimum', () => {
    expect(featherEdges(field(), 400).heights[0]).toBeCloseTo(0)
  })

  it('leaves the interior untouched', () => {
    expect(featherEdges(field(), 400).heights[20 * 41 + 2]).toBeCloseTo(50)
  })

  it('does not modify the original heightfield', () => {
    const hf = field()
    featherEdges(hf, 400)
    expect(hf.heights[0]).toBe(100)
  })
})
