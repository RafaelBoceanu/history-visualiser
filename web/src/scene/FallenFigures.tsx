import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import CustomShaderMaterial from 'three-custom-shader-material'
import { useTimeline } from '../app/timeline'
import {
  figureCount,
  figureFallTimes,
  type FormationSlots,
} from '../engine/figures'
import type { Heightfield } from '../engine/terrain'
import { strengthAt } from '../engine/units'
import type { Unit } from '../schema/scenario'
import { computeFallenLayout } from './fallenLayout'
import { ANIM, animTime, figureFragment, figureVertex } from './figureShader'
import { NEAR_IN, NEAR_OUT } from './lod'

interface FallenFiguresProps {
  unit: Unit
  geometry: THREE.BufferGeometry
  capacity: number
  slots: FormationSlots
  colour: string
  heightfield: Heightfield
  verticalScale: number
  figureScale: number
  menPerFigure: number
}

export function FallenFigures({
  unit,
  geometry,
  capacity,
  slots,
  colour,
  heightfield,
  verticalScale,
  figureScale,
  menPerFigure,
}: FallenFiguresProps) {
  // Where every figure falls is fixed, so it's worked out once
  const layout = useMemo(() => {
    const times = figureFallTimes(
      unit.keyframes,
      unit.initialStrength.best,
      capacity,
      menPerFigure,
    )
    return computeFallenLayout(
      unit,
      slots,
      times,
      heightfield,
      verticalScale,
      figureScale,
    )
  }, [
    unit,
    capacity,
    slots,
    heightfield,
    verticalScale,
    figureScale,
    menPerFigure,
  ])

  const uniforms = useMemo(
    () => ({
      uAnimTime: animTime,
      uState: { value: ANIM.fallen as number },
      uSideColour: { value: new THREE.Color(colour) },
    }),
    [colour],
  )

  const mesh = useRef<THREE.InstancedMesh>(null)
  const near = useRef(false)
  const shownTime = useRef(Number.NaN)
  const dirty = useRef(true)

  useEffect(() => {
    const m = mesh.current
    if (!m) return
    ;(m.instanceMatrix.array as Float32Array).set(layout.matrices)
    m.instanceMatrix.needsUpdate = true
    m.boundingSphere = layout.sphere ? layout.sphere.clone() : null
    dirty.current = true
  }, [layout])

  useFrame(({ camera }) => {
    const m = mesh.current
    if (!m) return
    if (!layout.sphere) {
      m.visible = false
      return
    }

    const time = useTimeline.getState().time
    const distance =
      camera.position.distanceTo(layout.sphere.center) - layout.sphere.radius
    const wasNear = near.current
    near.current = wasNear ? distance < NEAR_OUT : distance < NEAR_IN
    if (
      time === shownTime.current &&
      wasNear === near.current &&
      !dirty.current
    )
      return
    shownTime.current = time
    dirty.current = false

    // Fallen = everyone minus those still standing, even after the unit has gone
    const s = strengthAt(unit, time)
    const standing =
      s === null
        ? capacity
        : figureCount(unit.initialStrength.best, s, menPerFigure)
    const count = capacity - Math.min(capacity, standing)
    m.count = count
    m.visible = near.current && count > 0
  })

  return (
    <instancedMesh
      ref={mesh}
      args={[geometry, undefined, capacity]}
      receiveShadow
    >
      <CustomShaderMaterial
        baseMaterial={THREE.MeshStandardMaterial}
        vertexShader={figureVertex}
        fragmentShader={figureFragment}
        uniforms={uniforms}
        roughness={0.9}
      />
    </instancedMesh>
  )
}
