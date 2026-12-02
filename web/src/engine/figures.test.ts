import { describe, expect, it } from 'vitest'
import { figureCount, formationSlots, menPerFigure } from './figures'

describe('menPerFigure', () => {
  it('fits the total into the budget', () => {
    expect(menPerFigure(96200, 20000)).toBe(5)
    expect(menPerFigure(500, 20000)).toBe(1)
  })
})

describe('figureCount', () => {
  it('scales with remaining strength', () => {
    expect(figureCount(70000, 1, 5)).toBe(14000)
    expect(figureCount(70000, 0.5, 5)).toBe(7000)
  })
})

describe('formationSlots', () => {
  const slots = formationSlots(500, 10, 123)

  it('creates one slot per figure, inside the footprint', () => {
    expect(slots.u.length).toBe(500)
    for (let i = 0; i < 500; i++) {
      expect(Math.abs(slots.u[i]!)).toBeLessThanOrEqual(0.5)
      expect(Math.abs(slots.v[i]!)).toBeLessThanOrEqual(0.5)
    }
  })

  it('puts the front rank at the front', () => {
    for (let i = 0; i < 500; i++) {
      if (slots.row[i] === 0) expect(slots.v[i]!).toBeGreaterThan(0)
    }
  })

  it('is deterministic for a seed and differs between seeds', () => {
    expect(formationSlots(500, 10, 123).u).toEqual(slots.u)
    expect(formationSlots(500, 10, 999).u).not.toEqual(slots.u)
  })
})
