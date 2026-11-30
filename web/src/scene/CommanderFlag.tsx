import { sampleHeight, type Heightfield } from '../engine/terrain'
import type { Keyframe } from '../schema/scenario'
import { toWorld } from './coords'

interface CommanderFlagProps {
  keyframe: Keyframe
  colour: string
  heightfield: Heightfield
  verticalScale: number
}

export function CommanderFlag({
  keyframe,
  colour,
  heightfield,
  verticalScale,
}: CommanderFlagProps) {
  const ground = sampleHeight(heightfield, keyframe.e, keyframe.n)
  const position = toWorld(
    keyframe.e,
    keyframe.n,
    ground,
    heightfield.minElevation,
    verticalScale,
  )
  const rotationY = (-keyframe.facing * Math.PI) / 180

  return (
    <group position={position} rotation-y={rotationY}>
      <mesh position={[0, 30, 0]}>
        <cylinderGeometry args={[3, 3, 60, 8]} />
        <meshStandardMaterial color="#e8e2d0" />
      </mesh>
      <mesh position={[20, 50, 0]}>
        <boxGeometry args={[40, 22, 1]} />
        <meshStandardMaterial color={colour} />
      </mesh>
    </group>
  )
}
