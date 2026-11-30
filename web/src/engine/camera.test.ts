import { describe, expect, it } from 'vitest'
import { cameraOffset } from './camera'

describe('cameraOffset', () => {
  it('puts a camera looking north to the south of its target', () => {
    const o = cameraOffset(1000, 0, 0)
    expect(o.n).toBeCloseTo(-1000)
    expect(o.e).toBeCloseTo(0)
    expect(o.up).toBeCloseTo(0)
  })

  it('puts a camera looking east to the west of its target', () => {
    const o = cameraOffset(1000, 90, 0)
    expect(o.e).toBeCloseTo(-1000)
    expect(o.n).toBeCloseTo(0)
  })

  it('puts a camera looking straight down directly above', () => {
    const o = cameraOffset(1000, 0, 90)
    expect(o.up).toBeCloseTo(1000)
    expect(Math.hypot(o.e, o.n)).toBeCloseTo(0)
  })

  it('keeps the requested distance', () => {
    const o = cameraOffset(1000, 37, 52)
    expect(Math.hypot(o.e, o.n, o.up)).toBeCloseTo(1000)
  })
})
