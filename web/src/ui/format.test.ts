import { describe, expect, it } from 'vitest'
import { formatClock, formatStrength } from './format'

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

describe('formatClock', () => {
  it('formats hours, minutes and seconds', () => {
    expect(formatClock(0)).toBe('0:00:00')
    expect(formatClock(3725)).toBe('1:02:05')
    expect(formatClock(21600)).toBe('6:00:00')
  })
  it('drops fractions of a second', () => {
    expect(formatClock(59.9)).toBe('0:00:59')
  })
})
