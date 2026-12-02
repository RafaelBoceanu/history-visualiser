import * as THREE from 'three'
import type { FormationSlots } from '../engine/figures'
import { footprintBasis } from '../engine/formation'
import { sampleHeight, type Heightfield } from '../engine/terrain'
import type { UnitPose } from '../engine/units'
import { toWorldInto } from './coords'

const matrix = new THREE.Matrix4()
const scale = new THREE.Vector3()
const world = new Float32Array(3)

/** Place the first `visible` figures inside the unit's current footprint */
export function layoutFigures(
  mesh: THREE.InstancedMesh,
  slots: FormationSlots,
  visible: number,
  pose: UnitPose,
  hf: Heightfield,
  verticalScale: number,
  figureScale: number,
): void {
  const b = footprintBasis(pose.facing)
  const yaw = (-pose.facing * Math.PI) / 180

  for (let i = 0; i < visible; i++) {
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
    matrix.makeRotationY(yaw + (seed - 0.5) * 0.25)
    matrix.scale(scale.set(size, size, size))
    matrix.setPosition(world[0] ?? 0, world[1] ?? 0, world[2] ?? 0)
    mesh.setMatrixAt(i, matrix)
  }

  mesh.count = visible
  mesh.instanceMatrix.needsUpdate = true

  // A cheap, correct bounding sphere from the footprint, so the unit isn't culled by mistake
  toWorldInto(
    world,
    0,
    pose.e,
    pose.n,
    sampleHeight(hf, pose.e, pose.n),
    hf.minElevation,
    verticalScale,
  )
  mesh.boundingSphere ??= new THREE.Sphere()
  mesh.boundingSphere.center.set(world[0] ?? 0, world[1] ?? 0, world[2] ?? 0)
  mesh.boundingSphere.radius =
    Math.hypot(pose.width, pose.depth) / 2 + 10 * figureScale
}

export function setAnimState(
  uniforms: { uState: { value: number } },
  state: number,
): void {
  uniforms.uState.value = state
}
