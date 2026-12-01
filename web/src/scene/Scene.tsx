import { Sky } from '@react-three/drei'
import { useEffect } from 'react'
import { useTimeline } from '../app/timeline'
import { useSettings } from '../app/settings'
import { useHeightfield } from '../app/useHeightfield'
import type { Scenario } from '../schema/scenario'
import { LandmarkMarkers } from './LandmarkMarkers'
import { Terrain } from './Terrain'
import { CameraRig } from './CameraRig'
import { Units } from './Units'
import { TimelineDriver } from './TimelineDriver'

export function Scene({ scenario }: { scenario: Scenario }) {
  const heightfield = useHeightfield(scenario.terrain.id)
  const verticalScale = useSettings((s) => s.verticalScale)

  useEffect(() => {
    useTimeline.getState().load(scenario.duration)
  }, [scenario])

  return (
    <>
      <Sky distance={100000} sunPosition={[100, 40, 100]} />
      <TimelineDriver />
      <ambientLight intensity={0.5} />
      <directionalLight position={[3000, 4000, 2000]} intensity={1.5} />
      {heightfield && (
        <>
          <Terrain heightfield={heightfield} verticalScale={verticalScale} />
          <LandmarkMarkers
            landmarks={scenario.landmarks}
            heightfield={heightfield}
            verticalScale={verticalScale}
          />
          <CameraRig heightfield={heightfield} verticalScale={verticalScale} />
          <Units
            scenario={scenario}
            heightfield={heightfield}
            verticalScale={verticalScale}
          />
        </>
      )}
    </>
  )
}
