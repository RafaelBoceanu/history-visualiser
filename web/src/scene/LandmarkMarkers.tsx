import { Html } from '@react-three/drei'
import { sampleHeight, type Heightfield } from '../engine/terrain'
import type { Landmark } from '../schema/scenario'
import { toWorld } from './coords'
import { useCamera } from '../app/camera'

interface LandmarkMarkersProps {
  landmarks: Landmark[]
  heightfield: Heightfield
  verticalScale: number
}

export function LandmarkMarkers({
  landmarks,
  heightfield,
  verticalScale,
}: LandmarkMarkersProps) {
  return landmarks.map((l) => {
    const elevation = sampleHeight(heightfield, l.e, l.n)
    const position = toWorld(
      l.e,
      l.n,
      elevation,
      heightfield.minElevation,
      verticalScale,
    )
    return (
      <group key={l.id} position={position}>
        <mesh position={[0, 30, 0]} rotation-x={Math.PI}>
          <coneGeometry args={[15, 60, 12]} />
          <meshStandardMaterial color="'d9a441" />
        </mesh>
        <Html center position={[0, 90, 0]}>
          <div
            className="label clickable"
            onClick={() =>
              useCamera.getState().flyTo({ e: l.e, n: l.n, distance: 800 })
            }
          >
            {l.name}
          </div>
        </Html>
      </group>
    )
  })
}
