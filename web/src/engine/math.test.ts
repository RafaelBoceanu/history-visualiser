import { describe, expect, it } from 'vitest'
import { axisDelta, clamp01, lerp, lerpAngle, smoothstep } from './math'

describe('lerp', () => {
  it('interpolates between values', () => {
    expect(lerp(0, 10, 0.5)).toBe(5)
  })
  it('clamps t to [0, 1]', () => {
    expect(clamp01(-1)).toBe(0)
    expect(clamp01(2)).toBe(1)
  })
})

describe('lerpAngle', () => {
  it('turns the short way across north', () => {
    expect(lerpAngle(350, 10, 0.5)).toBeCloseTo(0)
    expect(lerpAngle(10, 350, 0.5)).toBeCloseTo(0)
  })
  it('reaches the target at t = 1', () => {
    expect(lerpAngle(350, 10, 1)).toBeCloseTo(10)
  })
  it('works normall when no wrap is needed', () => {
    expect(lerpAngle(0, 90, 0.5)).toBeCloseTo(45)
  })
})

describe('smoothstep', () => {
  it('is 0 below, 1 above and 0.5 halfway', () => {
    expect(smoothstep(0, 1, -1)).toBe(0)
    expect(smoothstep(0, 1, 2)).toBe(1)
    expect(smoothstep(0, 1, 0.5)).toBe(0.5)
  })
})

describe('axisDelta', () => {
  it('treats an about-face as no rotation', () => {
    expect(axisDelta(180, 0)).toBeCloseTo(0)
  })

  it('takes the short way between axes', () => {
    expect(axisDelta(10, 50)).toBeCloseTo(40)
    expect(axisDelta(0, 170)).toBeCloseTo(-10)
  })
})
