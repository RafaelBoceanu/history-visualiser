import type { CameraControlsImpl } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useRef } from 'react'
import type * as THREE from 'three'
import { FOG_COLOUR } from './palette'

export function Atmosphere() {
  const fog = useRef<THREE.Fog>(null)
  const controls = useThree((s) => s.controls) as CameraControlsImpl | null

  useFrame(() => {
    if (!fog.current || !controls) return
    // Fog starts just beyond what you are looking at, at any zoom level
    const d = controls.distance
    fog.current.near = d * 1.5
    fog.current.far = d * 6 + 8000
  })

  return <fog ref={fog} attach="fog" args={[FOG_COLOUR, 5000, 20000]} />
}
