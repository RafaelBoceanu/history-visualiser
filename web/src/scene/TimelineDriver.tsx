import { useFrame } from '@react-three/fiber'
import { useTimeline } from '../app/timeline'

const MAX_STEP = 0.1 // seconds; stops a jump after switching browser tabs

export function TimelineDriver() {
  useFrame((_, delta) => useTimeline.getState().tick(Math.min(delta, MAX_STEP)))
  return null
}
