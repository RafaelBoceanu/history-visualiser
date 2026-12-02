import { mulberry32 } from './random'
import type { Keyframe } from '../schema/scenario'

/** How many men each figure stands for, so the whole battle fits the figure budget */
export function menPerFigure(totalMen: number, budget: number): number {
  return Math.max(1, Math.ceil(totalMen / budget))
}

export function figureCount(
  initialMen: number,
  strength: number,
  menPerFig: number,
): number {
  return Math.max(0, Math.round((initialMen * strength) / menPerFig))
}

export interface FormationSlots {
  /** Across the formation, from -0.5 (left) to 0.5 (right), as a fraction of its width */
  u: Float32Array
  /** Front to back, from 0.5 (front) to -0.5 (back), as a fraction of its depth */
  v: Float32Array
  /** 0 for the front rank, 1 for the rear rank */
  row: Float32Array
  /** A random value per figure, for animation phase and size variation */
  seed: Float32Array
}

/**
 * Positions for n figures filling a formation, in random but fixed order.
 * Hiding figures from the end of the list thins the formation evenly
 */
export function formationSlots(
  n: number,
  aspect: number,
  seed: number,
): FormationSlots {
  const rand = mulberry32(seed)
  const cols = Math.max(1, Math.round(Math.sqrt(n * aspect)))
  const rows = Math.max(1, Math.ceil(n / cols))

  const order = Array.from({ length: n }, (_, i) => i)
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    const tmp = order[i]!
    order[i] = order[j]!
    order[j] = tmp
  }

  const u = new Float32Array(n)
  const v = new Float32Array(n)
  const row = new Float32Array(n)
  const seeds = new Float32Array(n)
  for (let k = 0; k < n; k++) {
    const slot = order[k]!
    const r = Math.floor(slot / cols)
    const c = slot % cols
    u[k] = (c + 0.5 + (rand() - 0.5) * 0.6) / cols - 0.5
    v[k] = 0.5 - (r + 0.5 + (rand() - 0.5) * 0.6) / rows
    row[k] = rows > 1 ? r / (rows - 1) : 0
    seeds[k] = rand()
  }
  return { u, v, row, seed: seeds }
}

/**
 * The battle time at which each figure falls, in survival order. Figure i is
 * standing while figureCount(...) > i, which means strength >= (i * 0.5) * menPerFig / initialMen.
 * Infinity for figures that never fall
 */
export function figureFallTimes(
  keyframes: Keyframe[],
  initialMen: number,
  capacity: number,
  menPerFig: number,
): Float64Array {
  const times = new Float64Array(capacity).fill(Infinity)
  const first = keyframes[0]
  if (!first) return times

  for (let i = 0; i < capacity; i++) {
    const threshold = ((i + 0.5) * menPerFig) / initialMen
    if (first.strength < threshold) {
      times[i] = first.t
      continue
    }
    for (let k = 0; k + 1 < keyframes.length; k++) {
      const a = keyframes[k]!
      const b = keyframes[k + 1]!
      if (a.strength >= threshold && b.strength < threshold) {
        times[i] =
          a.t +
          ((a.strength - threshold) / (a.strength - b.strength)) * (b.t - a.t)
        break
      }
    }
  }
  return times
}
