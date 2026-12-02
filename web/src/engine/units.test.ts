import { describe, expect, it } from 'vitest'
import type { Keyframe, Unit } from '../schema/scenario'
import {
  blockFacing,
  stateStartedAt,
  strengthAt,
  unitSpeedAt,
  unitStateAt,
} from './units'

const kf = (t: number, over: Partial<Keyframe> = {}): Keyframe => ({
  t,
  e: 0,
  n: 0,
  facing: 0,
  width: 100,
  depth: 20,
  strength: 1,
  state: 'formed',
  ...over,
})

const unit = (keyframes: Keyframe[]): Unit => ({
  id: 'u',
  sideId: 's',
  name: 'U',
  description: '',
  type: 'heavy-infantry',
  initialStrength: { best: 1000, sourceIds: [] },
  sourceIds: [],
  keyframes,
})

describe('unitStateAt', () => {
  it('is hidden before the first keyframe', () => {
    expect(unitStateAt(unit([kf(100)]), 50)).toBeNull()
  })

  it('blends position, size and strength linearly', () => {
    const u = unit([
      kf(0, { e: 0, width: 100, strength: 1 }),
      kf(100, { e: 200, width: 300, strength: 0.5 }),
    ])
    const p = unitStateAt(u, 25)!
    expect(p.e).toBeCloseTo(50)
    expect(p.width).toBeCloseTo(150)
    expect(p.strength).toBeCloseTo(0.875)
  })

  it('turns the short way round', () => {
    const u = unit([kf(0, { facing: 350 }), kf(100, { facing: 10 })])
    expect(unitStateAt(u, 50)!.facing).toBeCloseTo(0)
  })

  it('keeps the previous keyframe state until the next keyframe', () => {
    const u = unit([kf(0, { state: 'moving' }), kf(100, { state: 'engaged' })])
    expect(unitStateAt(u, 99)!.state).toBe('moving')
    expect(unitStateAt(u, 100)!.state).toBe('engaged')
  })

  it('holds the last keyframe after the end', () => {
    const u = unit([kf(0), kf(100, { e: 500 })])
    expect(unitStateAt(u, 9999)!.e).toBe(500)
  })

  it('moves towards a destroyed keyframe, then disappears', () => {
    const u = unit([kf(0, { e: 0 }), kf(100, { e: 100, state: 'destroyed' })])
    expect(unitStateAt(u, 50)!.e).toBeCloseTo(50)
    expect(unitStateAt(u, 100)).toBeNull()
  })

  it('depends only on time, not on what came before', () => {
    const u = unit([kf(0, { e: 0 }), kf(100, { e: 100 })])
    const first = unitStateAt(u, 70)
    unitStateAt(u, 10)
    expect(unitStateAt(u, 70)).toEqual(first)
  })
})

describe('formation axis', () => {
  it('keeps the footprint still during an about-face', () => {
    const u = unit([kf(0, { facing: 180 }), kf(100, { facing: 0 })])
    expect(unitStateAt(u, 50)!.axis).toBeCloseTo(180)
    expect(unitStateAt(u, 100)!.axis).toBeCloseTo(180)
  })

  it('rotates the footprint for a real wheel', () => {
    const u = unit([kf(0, { facing: 0 }), kf(100, { facing: 60 })])
    expect(unitStateAt(u, 50)!.axis).toBeCloseTo(30)
  })

  it('stays continuous across keyframes', () => {
    const u = unit([
      kf(0, { facing: 180 }),
      kf(100, { facing: 0 }),
      kf(200, { facing: 0 }),
    ])
    expect(unitStateAt(u, 150)!.axis).toBeCloseTo(180)
  })

  it('points the block at the end the men face', () => {
    const u = unit([kf(0, { facing: 180 }), kf(100, { facing: 0 })])
    expect(blockFacing(unitStateAt(u, 100)!) % 360).toBeCloseTo(0)
  })
})

describe('unitSpeedAt', () => {
  it('measures speed along the path', () => {
    const u = unit([kf(0, { e: 0 }), kf(100, { e: 200 })])
    expect(unitSpeedAt(u, 50)).toBeCloseTo(2)
  })

  it('is zero when holding position', () => {
    const u = unit([kf(0), kf(100)])
    expect(unitSpeedAt(u, 50)).toBe(0)
  })
})

describe('stateStartedAt', () => {
  it('finds when the current state began, across repeated keyframes', () => {
    const u = unit([
      kf(0),
      kf(100, { state: 'routing' }),
      kf(200, { state: 'routing' }),
    ])
    expect(stateStartedAt(u, 50)).toBe(0)
    expect(stateStartedAt(u, 250)).toBe(100)
  })
})

describe('strengthAt', () => {
  it('holds the terminal keyframe strength after a unit leaves', () => {
    const u = unit([kf(0), kf(100, { strength: 0.3, state: 'left' })])
    expect(strengthAt(u, 50)).toBeCloseTo(0.65)
    expect(strengthAt(u, 500)).toBeCloseTo(0.3)
  })
})
