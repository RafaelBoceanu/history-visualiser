import type { Unit, UnitState } from '../schema/scenario'
import { lerp, lerpAngle, axisDelta } from './math'

const TERMINAL: ReadonlySet<UnitState> = new Set(['destroyed', 'left'])

export interface UnitPose {
  e: number
  n: number
  /** Where the men face, in compass degrees */
  facing: number
  /**
   * Orientation of the footprint in degrees, not wrapped. Follows facing, except
   * that an about-face leaves it unchanged: the men turn, the formation stays put
   */
  axis: number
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

  // Walk to the current segment, unwrapping the axis as we go so it never jumps
  let i = 0
  let axisA = first.facing
  while (i + 1 < ks.length && ks[i + 1]!.t <= t) {
    axisA += axisDelta(axisA, ks[i + 1]!.facing)
    i++
  }
  const a = ks[i]!
  if (TERMINAL.has(a.state)) return null

  const b = ks[i + 1]
  if (!b) return { ...a, axis: axisA }

  const axisB = axisA + axisDelta(axisA, b.facing)
  const u = (t - a.t) / (b.t - a.t)
  return {
    e: lerp(a.e, b.e, u),
    n: lerp(a.n, b.n, u),
    facing: lerpAngle(a.facing, b.facing, u),
    axis: lerp(axisA, axisB, u),
    width: lerp(a.width, b.width, u),
    depth: lerp(a.depth, b.depth, u),
    strength: lerp(a.strength, b.strength, u),
    state: a.state,
  }
}

/** The direction to draw a block in: along its axis, pointing at whichever end the men face */
export function blockFacing(pose: UnitPose): number {
  return Math.cos(((pose.facing - pose.axis) * Math.PI) / 180) >= 0
    ? pose.axis
    : pose.axis + 180
}

/** Ground speed in metres per battle-second around time t, from the interpolated path */
export function unitSpeedAt(unit: Unit, t: number, window = 1): number {
  const a = unitStateAt(unit, t)
  const b = unitStateAt(unit, t + window)
  if (!a || !b) return 0
  return Math.hypot(b.e - a.e, b.n - a.n) / window
}

/** Battle time when the unit's current state began, or null before it enters */
export function stateStartedAt(unit: Unit, t: number): number | null {
  let start: number | null = null
  let prev: UnitState | null = null
  for (const k of unit.keyframes) {
    if (k.t > t) break
    if (k.state !== prev) {
      start = k.t
      prev = k.state
    }
  }
  return start
}

/**
 * Strength at time t, including after a destroyed or left keyframe (it holds
 * that keyframe's value). Null before the unit enters
 */
export function strengthAt(unit: Unit, t: number): number | null {
  const ks = unit.keyframes
  const first = ks[0]
  if (!first || t < first.t) return null
  let i = 0
  while (i + 1 < ks.length && ks[i + 1]!.t <= t) i++
  const a = ks[i]!
  const b = ks[i + 1]
  if (!b) return a.strength
  return lerp(a.strength, b.strength, (t - a.t) / (b.t - a.t))
}
