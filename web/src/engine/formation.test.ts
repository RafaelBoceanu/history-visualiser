import { describe, expect, it } from 'vitest'
import { drapeFootprint, localToEngine } from './formation'

const at = (facing: number) => ({ e: 0, n: 0, width: 100, depth: 20, facing })

describe('localToEngine', () => {
  it('moves north when going forward while facing north', () => {
    const p = localToEngine(at(0), 0, 10)
    expect(p.n).toBeCloseTo(10)
    expect(p.e).toBeCloseTo(0)
  })

  it('moves east when going forward while facing east', () => {
    const p = localToEngine(at(90), 0, 10)
    expect(p.e).toBeCloseTo(10)
  })

  it('has south on the right when facing east', () => {
    const p = localToEngine(at(90), 10, 0)
    expect(p.n).toBeCloseTo(-10)
    expect(p.e).toBeCloseTo(0)
  })
})

describe('drapeFootprint', () => {
  it('builds a grid whose first row is the front edge', () => {
    const grid = drapeFootprint(at(0), () => 5, 25)
    expect(grid.cols).toBe(4)
    expect(grid.rows).toBe(1)
    expect(grid.points.length).toBe(5 * 2 * 3)
    expect(grid.points[1]).toBeCloseTo(10) // first vertex n = depth / 2
  })

  it('takes elevation from the height function', () => {
    const grid = drapeFootprint(at(0), (e) => e, 25)
    expect(grid.points[2]).toBeCloseTo(-50) // left end, e = -width / 2
  })
})
