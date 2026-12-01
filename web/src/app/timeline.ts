import { create } from 'zustand'
import * as clock from '../engine/clock'

interface Timeline extends clock.ClockState {
  load: (duration: number) => void
  tick: (dtSeconds: number) => void
  toggle: () => void
  seek: (time: number) => void
  setSpeed: (speed: number) => void
}

export const useTimeline = create<Timeline>()((set, get) => ({
  time: 0,
  duration: 1,
  playing: false,
  speed: 120,
  load: (duration) => set({ time: 0, duration, playing: false }),
  tick: (dt) => {
    const s = get()
    if (!s.playing) return
    const next = clock.advance(s, dt)
    set({ time: next.time, playing: next.playing })
  },
  toggle: () => {
    const s = get()
    if (s.playing) {
      set({ playing: false })
    } else {
      const next = clock.play(s)
      set({ time: next.time, playing: true })
    }
  },
  seek: (time) => set({ time: clock.seek(get(), time).time }),
  setSpeed: (speed) => set({ speed }),
}))
