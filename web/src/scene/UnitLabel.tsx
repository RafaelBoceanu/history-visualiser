import { Html } from '@react-three/drei'
import { useCamera } from '../app/camera'
import { sampleHeight, type Heightfield } from '../engine/terrain'
import type { Keyframe, Unit } from '../schema/scenario'
import { formatStrength } from '../ui/format'
import { toWorld } from './coords'

interface UnitLabelProps {
  unit: Unit
  keyframe: Keyframe
  colour: string
  heightfield: Heightfield
  verticalScale: number
}

export function UnitLabel({
  unit,
  keyframe,
  colour,
  heightfield,
  verticalScale,
}: UnitLabelProps) {
  const ground = sampleHeight(heightfield, keyframe.e, keyframe.n)
  const [x, y, z] = toWorld(
    keyframe.e,
    keyframe.n,
    ground,
    heightfield.minElevation,
    verticalScale,
  )
  const flyTo = () =>
    useCamera.getState().flyTo({
      e: keyframe.e,
      n: keyframe.n,
      distance: Math.max(600, keyframe.width * 1.5),
    })

  return (
    <Html center position={[x, y + 80, z]}>
      <div
        className="unit-label clickable"
        style={{ borderLeftColor: colour }}
        onClick={flyTo}
      >
        <div className="unit-name">{unit.name}</div>
        <div className="unit-strength">
          {formatStrength(unit.initialStrength, keyframe.strength)}
        </div>
      </div>
    </Html>
  )
}
