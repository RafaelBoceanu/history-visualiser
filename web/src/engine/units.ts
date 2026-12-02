import type { Unit, UnitState } from '../schema/scenario'
import { lerp, lerpAngle } from './math'

const TERMINAL: ReadonlySet<UnitState> = new Set(['destroyed', 'left'])

export interface UnitPose {
  e: number
  n: number
  facing: number
  width: number
  depth: number
  strength: number
  state: UnitState
}

/**
 * Where a unit is at time t, blended between keyframes. A pure function of t,
 * so scrubbing in either direction always gives the same result.
 * Null before the unit enters, or once it reaches a destroyed or left keyframe.
 */
export function unitStateAt(unit: Unit, t: number): UnitPose | null {
  const ks = unit.keyframes
  const first = ks[0]
  if (!first || t < first.t) return null

  let i = 0
  while (i + 1 < ks.length && ks[i + 1]!.t <= t) i++
  const a = ks[i]!
  if (TERMINAL.has(a.state)) return null

  const b = ks[i + 1]
  if (!b) return { ...a }

  const u = (t - a.t) / (b.t - a.t)
  return {
    e: lerp(a.e, b.e, u),
    n: lerp(a.n, b.n, u),
    facing: lerpAngle(a.facing, b.facing, u),
    width: lerp(a.width, b.width, u),
    depth: lerp(a.depth, b.depth, u),
    strength: lerp(a.strength, b.strength, u),
    state: a.state,
  }
}

/** Ground speed in metres per battle-second around time t, from the interpolated path */
export function unitSpeedAt(unit: Unit, t: number, window = 1): number {
  const a = unitStateAt(unit, t)
  const b = unitStateAt(unit, t + window)
  if (!a || !b) return 0
  return Math.hypot(b.e - a.e, b.n - a.n) / window
}
