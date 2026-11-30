import { CameraControls, CameraControlsImpl } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useCamera } from '../app/camera'
import { cameraOffset, overviewView, type View } from '../engine/camera'
import { sampleHeight, type Heightfield } from '../engine/terrain'
import { fromWorld, offsetToWorld, toWorld } from './coords'

const { ACTION } = CameraControlsImpl
const CLEARANCE = 20 // metres the camera must stay above the ground
const PAN_SPEED = 0.8 // fraction of the camera distance per second
const TURN_SPEED = 1.2 // radians per second

function groundPoint(
  hf: Heightfield,
  verticalScale: number,
  e: number,
  n: number,
) {
  return toWorld(e, n, sampleHeight(hf, e, n), hf.minElevation, verticalScale)
}

function applyView(
  controls: CameraControlsImpl,
  view: View,
  hf: Heightfield,
  verticalScale: number,
  animate: boolean,
) {
  const [tx, ty, tz] = groundPoint(hf, verticalScale, view.e, view.n)
  const [ox, oy, oz] = offsetToWorld(
    cameraOffset(view.distance, view.headingDeg, view.pitchDeg),
  )
  void controls.setLookAt(tx + ox, ty + oy, tz + oz, tx, ty, tz, animate)
}

function useHeldKeys() {
  const keys = useRef(new Set<string>())
  useEffect(() => {
    const held = keys.current
    const isTyping = (t: EventTarget | null) =>
      t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement
    const down = (ev: KeyboardEvent) => {
      if (!isTyping(ev.target)) held.add(ev.code)
    }
    const up = (ev: KeyboardEvent) => held.delete(ev.code)
    const clear = () => held.clear()
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', clear)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', clear)
    }
  }, [])
  return keys
}

interface CameraRigProps {
  heightfield: Heightfield
  verticalScale: number
}

export function CameraRig({ heightfield, verticalScale }: CameraRigProps) {
  const ref = useRef<CameraControlsImpl>(null)
  const request = useCamera((s) => s.request)
  const keys = useHeldKeys()
  const scratch = useMemo(() => new THREE.Vector3(), [])

  // Configure once per terrain and start on the overview
  useEffect(() => {
    const c = ref.current
    if (!c) return
    c.mouseButtons.left = ACTION.TRUCK
    c.mouseButtons.right = ACTION.ROTATE
    c.mouseButtons.wheel = ACTION.DOLLY
    c.verticalDragToForward = true
    c.dollyToCursor = true
    c.minDistance = 50
    c.maxDistance = heightfield.sizeMetres * 1.2
    c.maxPolarAngle = THREE.MathUtils.degToRad(82)
    c.smoothTime = 0.5
    const half = heightfield.sizeMetres / 2
    c.setBoundary(
      new THREE.Box3(
        new THREE.Vector3(-half, -1000, -half),
        new THREE.Vector3(half, 10000, half),
      ),
    )
    applyView(
      c,
      overviewView(heightfield.sizeMetres),
      heightfield,
      verticalScale,
      false,
    )
  }, [heightfield, verticalScale])

  // Carry out camera commands from the store
  useEffect(() => {
    const c = ref.current
    if (!c || !request) return
    if (request.kind === 'reset') {
      applyView(
        c,
        overviewView(heightfield.sizeMetres),
        heightfield,
        verticalScale,
        true,
      )
    } else {
      const { e, n, distance } = request.target
      const [tx, ty, tz] = groundPoint(heightfield, verticalScale, e, n)
      void c.moveTo(tx, ty, tz, true)
      void c.dollyTo(distance, true)
    }
  }, [request, heightfield, verticalScale])

  useFrame((_, delta) => {
    const c = ref.current
    if (!c) return

    // Keyboard: WASD or arrows to pan, Q/E to rotate
    const held = keys.current
    const pressed = (...codes: string[]) =>
      codes.some((k) => held.has(k)) ? 1 : 0
    const right = pressed('KeyD', 'ArrowRight') - pressed('KeyA', 'ArrowLeft')
    const forward = pressed('KeyW', 'ArrowUp') - pressed('KeyS', 'ArrowDown')
    const turn = pressed('KeyQ') - pressed('KeyE')
    const speed = c.distance * PAN_SPEED * delta
    if (right) void c.truck(right * speed, 0, true)
    if (forward) void c.forward(forward * speed, true)
    if (turn) void c.rotate(turn * TURN_SPEED * delta, 0, true)

    // Never let the camera go below the ground, even over hills
    c.getPosition(scratch)
    const { e, n } = fromWorld(scratch.x, scratch.z)
    const [, groundY] = groundPoint(heightfield, verticalScale, e, n)
    if (scratch.y < groundY + CLEARANCE) {
      void c.setPosition(scratch.x, groundY + CLEARANCE, scratch.z, false)
    }
  })

  return <CameraControls ref={ref} makeDefault />
}
