import { describe, expect, it } from 'vitest'
import { hashString, mulberry32 } from './random'

describe('mulberry32', () => {
  it('gives the same sequence for the same seed', () => {
    const a = mulberry32(42)
    const b = mulberry32(42)
    expect([a(), a(), a()]).toEqual([b(), b(), b()])
  })

  it('stays within [0, 1)', () => {
    const r = mulberry32(7)
    for (let i = 0; i < 1000; i++) {
      const x = r()
      expect(x).toBeGreaterThanOrEqual(0)
      expect(x).toBeLessThan(1)
    }
  })
})

describe('hashString', () => {
  it('is stable and distinguishes IDs', () => {
    expect(hashString('roman-infantry')).toBe(hashString('roman-infantry'))
    expect(hashString('roman-infantry')).not.toBe(
      hashString('numidian-cavalry'),
    )
  })
})
