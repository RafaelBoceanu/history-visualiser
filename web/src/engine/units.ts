import type { Keyframe, Unit, UnitState } from '../schema/scenario'

const TERMINAL: ReadonlySet<UnitState> = new Set(['destroyed', 'left'])

/**
 * The latest keyframe at or before time t. Null before the unit enters the
 * battle, or once it has been destroyed or has left.
 */
export function keyframeAt(unit: Unit, t: number): Keyframe | null {
  let current: Keyframe | null = null
  for (const k of unit.keyframes) {
    if (k.t > t) break
    current = k
  }
  if (!current || TERMINAL.has(current.state)) return null
  return current
}
