import { useEffect } from 'react'
import { Stats } from '@react-three/drei'
import { useTimeline } from '../app/timeline'
import { useSettings } from '../app/settings'
import { useHeightfield } from '../app/useHeightfield'
import type { Scenario } from '../schema/scenario'
import { LandmarkMarkers } from './LandmarkMarkers'
import { Terrain } from './Terrain'
import { CameraRig } from './CameraRig'
import { Units } from './Units'
import { TimelineDriver } from './TimelineDriver'
import { Atmosphere } from './Atmosphere'
import { HEMI_GROUND, HEMI_SKY } from './palette'
import { PostEffects } from './PostEffects'
import { SkyDome } from './SkyDome'
import { SunLight } from './SunLight'
import { FigureAnimation } from './FigureAnimation'

export function Scene({
  scenario,
  menPerFigure,
}: {
  scenario: Scenario
  menPerFigure: number
}) {
  const heightfield = useHeightfield(scenario.terrain.id)
  const verticalScale = useSettings((s) => s.verticalScale)
  const figureScale = useSettings((s) => s.figureScale)

  useEffect(() => {
    useTimeline.getState().load(scenario.duration)
  }, [scenario])

  return (
    <>
      <TimelineDriver />
      <FigureAnimation />
      <SkyDome />
      <Atmosphere />
      <hemisphereLight args={[HEMI_SKY, HEMI_GROUND, 0.9]} />
      <SunLight />
      {heightfield && (
        <>
          <Terrain heightfield={heightfield} verticalScale={verticalScale} />
          <LandmarkMarkers
            landmarks={scenario.landmarks}
            heightfield={heightfield}
            verticalScale={verticalScale}
          />
          <Units
            scenario={scenario}
            heightfield={heightfield}
            verticalScale={verticalScale}
            menPerFigure={menPerFigure}
            figureScale={figureScale}
          />
          <CameraRig heightfield={heightfield} verticalScale={verticalScale} />
        </>
      )}
      <PostEffects />
      {import.meta.env.DEV && <Stats className="stats" />}
    </>
  )
}
