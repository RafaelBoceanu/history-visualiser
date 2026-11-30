import { describe, expect, it } from 'vitest'
import { formatStrength } from './format'

describe('formatStrength', () => {
  it('shows the best estimate and range', () => {
    const est = { min: 55000, best: 70000, max: 80000, sourceIds: [] }
    expect(formatStrength(est, 1)).toBe('70,000 (55,000 to 80,000)')
  })

  it('scales the whole range by remaining strength', () => {
    const est = { min: 55000, best: 70000, max: 80000, sourceIds: [] }
    expect(formatStrength(est, 0.95)).toBe('66,500 (52,300 to 76,000)')
  })

  it('omits the range when there is none', () => {
    expect(formatStrength({ best: 22000, sourceIds: [] }, 1)).toBe('22,000')
  })

  it('does not round small numbers to hundreds', () => {
    expect(formatStrength({ best: 200, sourceIds: [] }, 1)).toBe('200')
  })
})
