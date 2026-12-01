import type { CameraControlsImpl } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { clamp } from '../engine/math'
import { offsetToWorld } from './coords'
import { SUN_COLOUR } from './palette'

const SHADOW_MAP_SIZE = 2048
const SUN_AZIMUTH_DEG = 110 // east-south-east: a summer morning
const SUN_ELEVATION_DEG = 22 // low enough for gentle relief to cast shadows

const az = THREE.MathUtils.degToRad(SUN_AZIMUTH_DEG)
const el = THREE.MathUtils.degToRad(SUN_ELEVATION_DEG)

/** Unit vector from the ground towards the sun, in three.js axes */
const SUN_DIRECTION = new THREE.Vector3(
    ...offsetToWorld({
        e: Math.sin(az) * Math.cos(el),
        n: Math.cos(az) * Math.cos(el),
        up: Math.sin(el),
    }),
).normalize()

// The shadow camera's own axes, matching how three.js orients it
const LIGHT_RIGHT = new THREE.Vector3()
    .crossVectors(new THREE.Vector3(0, 1, 0), SUN_DIRECTION)
    .normalize()
const LIGHT_UP = new THREE.Vector3().crossVectors(SUN_DIRECTION, LIGHT_RIGHT)

export function SunLight() {
    const light = useRef<THREE.DirectionalLight>(null)
    const controls = useThree((s) => s.controls) as CameraControlsImpl | null
    const target = useMemo(() => new THREE.Vector3(), [])
    const snapped = useMemo(() => new THREE.Vector3(), [])
    
    useFrame(() => {
        const l = light.current
        if (!l || !controls) return

        // The shadow area follow zoon in power-of-two steps, so it rarely changes size
        const half = clamp(2 ** Math.ceil(Math.log2(controls.distance * 0.75)), 256, 8192)
        const texel = (half * 2) / SHADOW_MAP_SIZE

        // Snap the centre to whole shadow-map texels, so shadows don't shimmer while panning
        controls.getTarget(target)
        const r = Math.round(target.dot(LIGHT_RIGHT) / texel) * texel
        const u = Math.round(target.dot(LIGHT_UP) / texel) * texel
        const d = target.dot(SUN_DIRECTION)
        snapped
            .copy(LIGHT_RIGHT)
            .multiplyScalar(r)
            .addScaledVector(LIGHT_UP, u)
            .addScaledVector(SUN_DIRECTION, d)

        l.position.copy(snapped).addScaledVector(SUN_DIRECTION, 10000)
        l.target.position.copy(snapped)
        l.target.updateMatrixWorld()

        const cam = l.shadow.camera
        if (cam.right !== half) {
            cam.left = -half
            cam.right = half
            cam.top = half
            cam.bottom = -half
            cam.updateProjectionMatrix()
            l.shadow.normalBias = texel * 1.5
        }
    })

    return (
        <directionalLight
            ref={light}
            castShadow
            color={SUN_COLOUR}
            intensity={3}
            shadow-mapSize={[SHADOW_MAP_SIZE, SHADOW_MAP_SIZE]}
            shadow-camera-near={10}
            shadow-camera-far={20000}
            shadow-bias={-0.0002}
        />
    )
} 