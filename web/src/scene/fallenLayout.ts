import * as THREE from 'three'
import type { FormationSlots } from '../engine/figures'
import { footprintBasis } from '../engine/formation'
import { sampleHeight, type Heightfield } from '../engine/terrain'
import { unitStateAt } from '../engine/units'
import type { Unit } from '../schema/scenario'
import { toWorldInto } from './coords'

export interface FallenLayout {
  /** One matrix per figure, in reverse survival order: index 0 falls first */
  matrices: Float32Array
  sphere: THREE.Sphere | null
}

const rotation = new THREE.Matrix4()
const yawMatrix = new THREE.Matrix4()
const scale = new THREE.Vector3()
const point = new THREE.Vector3()
const world = new Float32Array(3)

export function computeFallenLayout(
  unit: Unit,
  slots: FormationSlots,
  fallTimes: Float64Array,
  hf: Heightfield,
  verticalScale: number,
  figureScale: number,
): FallenLayout {
  const capacity = fallTimes.length
  const matrices = new Float32Array(capacity * 16)
  const bounds = new THREE.Box3()

  for (let i = 0; i < capacity; i++) {
    const tf = fallTimes[i] ?? Infinity
    if (!Number.isFinite(tf)) continue
    // Just before the fall time, in case it lands exactly on a destroyed keyframe
    const pose = unitStateAt(unit, tf - 0.001) ?? unitStateAt(unit, tf)
    if (!pose) continue

    const b = footprintBasis(pose.axis)
    const across = (slots.u[i] ?? 0) * pose.width
    const forward = (slots.v[i] ?? 0) * pose.depth
    const e = pose.e + across * b.rightE + forward * b.fwdE
    const n = pose.n + across * b.rightN + forward * b.fwdN
    toWorldInto(
      world,
      0,
      e,
      n,
      sampleHeight(hf, e, n),
      hf.minElevation,
      verticalScale,
    )

    const seed = slots.seed[i] ?? 0
    const size = figureScale * (0.92 + 0.16 * seed)
    // Lie the figure on its back, then turn it to a random heading
    rotation.makeRotationX(Math.PI / 2)
    yawMatrix.makeRotationY(seed * Math.PI * 2)
    rotation.premultiply(yawMatrix)
    rotation.scale(scale.set(size, size, size))
    rotation.setPosition(
      world[0] ?? 0,
      (world[1] ?? 0) + 0.2 * size,
      world[2] ?? 0,
    )

    rotation.toArray(matrices, (capacity - 1 - i) * 16)
    bounds.expandByPoint(point.set(world[0] ?? 0, world[1] ?? 0, world[2] ?? 0))
  }

  const sphere = bounds.isEmpty()
    ? null
    : bounds.getBoundingSphere(new THREE.Sphere())
  if (sphere) sphere.radius += 5 * figureScale
  return { matrices, sphere }
}
