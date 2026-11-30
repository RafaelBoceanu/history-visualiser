import { create } from 'zustand'

/** Same shape as a scenario event's focus, so events cad drive the camera directly */
export interface FlyTarget {
  e: number
  n: number
  distance: number
}

export type CameraRequest =
  | { kind: 'flyTo'; target: FlyTarget; id: number }
  | { kind: 'reset'; id: number }

interface CameraState {
  request: CameraRequest | null
  flyTo: (target: FlyTarget) => void
  reset: () => void
}

let nextId = 0

export const useCamera = create<CameraState>()((set) => ({
  request: null,
  flyTo: (target) => set({ request: { kind: 'flyTo', target, id: ++nextId } }),
  reset: () => set({ request: { kind: 'reset', id: ++nextId } }),
}))
