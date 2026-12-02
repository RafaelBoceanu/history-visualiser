import { Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import CustomShaderMaterial from 'three-custom-shader-material'
import { useCamera } from '../app/camera'
import { useTimeline } from '../app/timeline'
import { figureCount, formationSlots } from '../engine/figures'
import { gridFor } from '../engine/formation'
import { hashString } from '../engine/random'
import { sampleHeight, type Heightfield } from '../engine/terrain'
import {
  unitSpeedAt,
  unitStateAt,
  type UnitPose,
  stateStartedAt,
  blockFacing,
} from '../engine/units'
import { smoothstep } from '../engine/math'
import type { Unit } from '../schema/scenario'
import { formatStrength } from '../ui/format'
import { createBlockGeometry, updateBlockGeometry } from './blockGeometry'
import { CommanderFlag } from './CommanderFlag'
import { toWorld } from './coords'
import { createFigureGeometry } from './figureGeometry'
import { ANIM, animTime, figureFragment, figureVertex } from './figureShader'
import { layoutFigures, setAnimState } from './unitFigures'
import { NEAR_IN, NEAR_OUT } from './lod'
import { FallenFigures } from './FallenFigures'

const LABEL_HEIGHT = 80
const MARCH_SPEED = 0.1 // metres per battle-second

function animStateFor(unit: Unit, time: number, pose: UnitPose): number {
  if (pose.state === 'routing') return ANIM.rout
  if (pose.state === 'engaged') return ANIM.fight
  return unitSpeedAt(unit, time) > MARCH_SPEED ? ANIM.march : ANIM.idle
}

const ROUT_SPREAD_TIME = 600 // battle seconds for a routing unit to fully break up

function disorderFor(unit: Unit, time: number, pose: UnitPose): number {
  if (pose.state !== 'routing') return 0
  const since = stateStartedAt(unit, time)
  return since === null ? 0 : smoothstep(0, ROUT_SPREAD_TIME, time - since)
}

interface UnitViewProps {
  unit: Unit
  colour: string
  heightfield: Heightfield
  verticalScale: number
  menPerFigure: number
  figureScale: number
}

export function UnitView({
  unit,
  colour,
  heightfield,
  verticalScale,
  menPerFigure,
  figureScale,
}: UnitViewProps) {
  const isCommander = unit.type === 'commander'

  const block = useMemo(() => {
    if (isCommander) return null
    const maxWidth = Math.max(...unit.keyframes.map((k) => k.width))
    const maxDepth = Math.max(...unit.keyframes.map((k) => k.depth))
    const { cols, rows } = gridFor(maxWidth, maxDepth)
    return createBlockGeometry(cols, rows, colour)
  }, [unit, isCommander, colour])

  useEffect(() => () => block?.geometry.dispose(), [block])

  const figures = useMemo(() => {
    if (isCommander) return null
    const maxWidth = Math.max(...unit.keyframes.map((k) => k.width))
    const maxDepth = Math.max(...unit.keyframes.map((k) => k.depth))
    const capacity = Math.max(
      1,
      figureCount(unit.initialStrength.best, 1, menPerFigure),
    )
    const slots = formationSlots(
      capacity,
      maxWidth / maxDepth,
      hashString(unit.id),
    )
    return { capacity, slots, geometry: createFigureGeometry(unit.type, slots) }
  }, [unit, isCommander, menPerFigure])

  useEffect(() => () => figures?.geometry.dispose(), [figures])

  const uniforms = useMemo(
    () => ({
      uAnimTime: animTime,
      uState: { value: ANIM.idle as number },
      uSideColour: { value: new THREE.Color(colour) },
    }),
    [colour],
  )

  const body = useRef<THREE.Group>(null)
  const figuresMesh = useRef<THREE.InstancedMesh>(null)
  const label = useRef<THREE.Group>(null)
  const labelEl = useRef<HTMLDivElement>(null)
  const strengthEl = useRef<HTMLDivElement | null>(null)
  const blockMaterial = useRef<THREE.MeshStandardMaterial>(null)

  const pose = useRef<UnitPose | null>(null)
  const poseTime = useRef(Number.NaN)
  const near = useRef(false)
  const dirty = useRef(true)
  const centre = useMemo(() => new THREE.Vector3(), [])

  // Anything other than time or camera changed: redraw on the next frame.
  useEffect(() => {
    dirty.current = true
  }, [block, figures, heightfield, verticalScale, figureScale])

  useFrame(({ camera }) => {
    const time = useTimeline.getState().time
    let changed = dirty.current
    if (time !== poseTime.current) {
      poseTime.current = time
      pose.current = unitStateAt(unit, time)
      changed = true
    }

    const p = pose.current
    if (!p) {
      if (changed) {
        if (body.current) body.current.visible = false
        if (figuresMesh.current) figuresMesh.current.visible = false
        if (labelEl.current) labelEl.current.style.display = 'none'
        dirty.current = !labelEl.current // retry until the label exists
      }
      return
    }

    if (changed) {
      const ground = sampleHeight(heightfield, p.e, p.n)
      centre.set(
        ...toWorld(p.e, p.n, ground, heightfield.minElevation, verticalScale),
      )
    }

    // Level of detail, checked every frame because the camera can move while paused.
    const distance =
      camera.position.distanceTo(centre) - Math.hypot(p.width, p.depth) / 2
    const wasNear = near.current
    near.current =
      figures !== null && (wasNear ? distance < NEAR_OUT : distance < NEAR_IN)
    if (near.current !== wasNear) changed = true
    if (!changed) return

    dirty.current = !(labelEl.current && strengthEl.current)

    if (body.current) body.current.visible = !near.current
    if (block && !near.current) {
      updateBlockGeometry(
        block,
        { ...p, facing: blockFacing(p) },
        heightfield,
        verticalScale,
      )
      if (blockMaterial.current)
        blockMaterial.current.opacity = p.state === 'routing' ? 0.45 : 1
    } else if (!block && body.current) {
      body.current.position.copy(centre)
      body.current.rotation.y = (-p.facing * Math.PI) / 180
    }

    const mesh = figuresMesh.current
    if (mesh && figures) {
      mesh.visible = near.current
      if (near.current) {
        const visible = Math.min(
          figures.capacity,
          figureCount(unit.initialStrength.best, p.strength, menPerFigure),
        )
        layoutFigures(
          mesh,
          figures.slots,
          visible,
          p,
          heightfield,
          verticalScale,
          figureScale,
          disorderFor(unit, poseTime.current, p),
        )
        setAnimState(uniforms, animStateFor(unit, poseTime.current, p))
      }
    }

    if (labelEl.current) labelEl.current.style.display = ''
    label.current?.position.set(centre.x, centre.y + LABEL_HEIGHT, centre.z)
    const text = formatStrength(unit.initialStrength, p.strength)
    if (strengthEl.current && strengthEl.current.textContent !== text) {
      strengthEl.current.textContent = text
    }
  })

  const flyTo = () => {
    const current = unitStateAt(unit, useTimeline.getState().time)
    if (current) {
      useCamera.getState().flyTo({
        e: current.e,
        n: current.n,
        distance: Math.max(600, current.width * 1.5),
      })
    }
  }

  return (
    <>
      <group ref={body}>
        {block ? (
          <mesh geometry={block.geometry} receiveShadow>
            <meshStandardMaterial
              ref={blockMaterial}
              transparent
              vertexColors
              roughness={0.8}
              polygonOffset
              polygonOffsetFactor={-4}
              polygonOffsetUnits={-4}
            />
          </mesh>
        ) : (
          <CommanderFlag colour={colour} />
        )}
      </group>

      {figures && (
        <instancedMesh
          ref={figuresMesh}
          args={[figures.geometry, undefined, figures.capacity]}
          castShadow
          receiveShadow
        >
          <CustomShaderMaterial
            baseMaterial={THREE.MeshStandardMaterial}
            vertexShader={figureVertex}
            fragmentShader={figureFragment}
            uniforms={uniforms}
            roughness={0.85}
          />
        </instancedMesh>
      )}

      {figures && (
        <FallenFigures
          unit={unit}
          geometry={figures.geometry}
          capacity={figures.capacity}
          slots={figures.slots}
          colour={colour}
          heightfield={heightfield}
          verticalScale={verticalScale}
          figureScale={figureScale}
          menPerFigure={menPerFigure}
        />
      )}

      <group ref={label}>
        <Html center>
          <div
            ref={labelEl}
            className="unit-label clickable"
            style={{ borderLeftColor: colour }}
            onClick={flyTo}
          >
            <div className="unit-name">{unit.name}</div>
            <div
              ref={(el) => {
                strengthEl.current = el
                const current = el
                  ? unitStateAt(unit, useTimeline.getState().time)
                  : null
                if (el && current)
                  el.textContent = formatStrength(
                    unit.initialStrength,
                    current.strength,
                  )
              }}
              className="unit-strength"
            />
          </div>
        </Html>
      </group>
    </>
  )
}
