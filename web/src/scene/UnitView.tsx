import { Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import type * as THREE from 'three'
import { useCamera } from '../app/camera'
import { useTimeline } from '../app/timeline'
import { gridFor } from '../engine/formation'
import { sampleHeight, type Heightfield } from '../engine/terrain'
import { unitStateAt } from '../engine/units'
import type { Unit } from '../schema/scenario'
import { formatStrength } from '../ui/format'
import { createBlockGeometry, updateBlockGeometry } from './blockGeometry'
import { CommanderFlag } from './CommanderFlag'
import { toWorld } from './coords'

const LABEL_HEIGHT = 80

interface UnitViewProps {
  unit: Unit
  colour: string
  heightfield: Heightfield
  verticalScale: number
}

export function UnitView({
  unit,
  colour,
  heightfield,
  verticalScale,
}: UnitViewProps) {
  const isCommander = unit.type === 'commander'

  // Sized once, from the unit's largest keyframe, then updated in place
  const block = useMemo(() => {
    if (isCommander) return null
    const maxWidth = Math.max(...unit.keyframes.map((k) => k.width))
    const maxDepth = Math.max(...unit.keyframes.map((k) => k.depth))
    const { cols, rows } = gridFor(maxWidth, maxDepth)
    return createBlockGeometry(cols, rows, colour)
  }, [unit, isCommander, colour])

  useEffect(() => () => block?.geometry.dispose(), [block])

  const body = useRef<THREE.Group>(null)
  const label = useRef<THREE.Group>(null)
  const labelEl = useRef<HTMLDivElement>(null)
  const strengthEl = useRef<HTMLDivElement>(null)
  const drawnAt = useRef(Number.NaN)

  // Force a redraw when anythin other than time changes
  useEffect(() => {
    drawnAt.current = Number.NaN
  }, [block, heightfield, verticalScale])

  useFrame(() => {
    const time = useTimeline.getState().time
    if (drawnAt.current === time) return // paused: nothing to do
    drawnAt.current = time

    const pose = unitStateAt(unit, time)
    if (body.current) body.current.visible = pose !== null
    if (labelEl.current) labelEl.current.style.display = pose ? '' : 'none'
    if (!pose) return

    const ground = sampleHeight(heightfield, pose.e, pose.n)
    const [x, y, z] = toWorld(
      pose.e,
      pose.n,
      ground,
      heightfield.minElevation,
      verticalScale,
    )

    if (block) {
      updateBlockGeometry(block, pose, heightfield, verticalScale)
    } else if (body.current) {
      body.current.position.set(x, y, z)
      body.current.rotation.y = (-pose.facing * Math.PI) / 180
    }

    label.current?.position.set(x, y + LABEL_HEIGHT, z)
    const text = formatStrength(unit.initialStrength, pose.strength)
    if (strengthEl.current && strengthEl.current.textContent !== text) {
      strengthEl.current.textContent = text
    }
  })

  const flyTo = () => {
    const pose = unitStateAt(unit, useTimeline.getState().time)
    if (pose) {
      useCamera.getState().flyTo({
        e: pose.e,
        n: pose.n,
        distance: Math.max(600, pose.width * 1.5),
      })
    }
  }

  return (
    <>
      <group ref={body}>
        {block ? (
          <mesh geometry={block.geometry} receiveShadow>
            <meshStandardMaterial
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
                const pose = el ? unitStateAt(unit, useTimeline.getState().time) : null
                if (el && pose) el.textContent = formatStrength(unit.initialStrength, pose.strength)
              }}
              className="unit-strength"
            />
          </div>
        </Html>
      </group>
    </>
  )
}
