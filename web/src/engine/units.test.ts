import { describe, expect, it } from 'vitest'
import type { Keyframe, Unit } from '../schema/scenario'
import { keyframeAt } from './units'

const kf = (t: number, state: Keyframe['state'] = 'formed'): Keyframe => ({
  t,
  e: 0,
  n: 0,
  facing: 0,
  width: 100,
  depth: 20,
  strength: 1,
  state,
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

describe('keyframeAt', () => {
  it('returns the latest keyframe at or before t', () => {
    const u = unit([kf(0), kf(100), kf(200)])
    expect(keyframeAt(u, 150)?.t).toBe(100)
    expect(keyframeAt(u, 200)?.t).toBe(200)
  })

  it('hides a unit before it enters', () => {
    expect(keyframeAt(unit([kf(300)]), 100)).toBeNull()
  })

  it('hides a unit once destroyed', () => {
    const u = unit([kf(0), kf(500, 'destroyed')])
    expect(keyframeAt(u, 499)).not.toBeNull()
    expect(keyframeAt(u, 500)).toBeNull()
  })
})
