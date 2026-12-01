import { describe, expect, it } from 'vitest'
import { fromWorld, offsetToWorld, toWorld } from './coords'

describe('coords', () => {
  it('maps north to -Z and back', () => {
    const [x, , z] = toWorld(100, 250, 0, 0, 1)
    expect(z).toBe(-250)
    expect(fromWorld(x, z)).toEqual({ e: 100, n: 250 })
  })

  it('maps engine up to three.js Y', () => {
    expect(offsetToWorld({ e: 1, n: 2, up: 3 })).toEqual([1, 3, -2])
  })
})
