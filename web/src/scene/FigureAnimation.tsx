import { useFrame } from '@react-three/fiber'
import { useTimeline } from '../app/timeline'
import { animTime } from './figureShader'

/** Advances the shared animation clock in real time, and only while playing */
export function FigureAnimation() {
  useFrame((_, delta) => {
    if (useTimeline.getState().playing) animTime.value += Math.min(delta, 0.1)
  })
  return null
}
