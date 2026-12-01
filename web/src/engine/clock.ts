import { clamp } from './math'

export interface ClockState {
  time: number
  duration: number
  playing: boolean
  /** Battle seconds per real second */
  speed: number
}

/** Move time forward while playing. Stops and pauses at the end */
export function advance(s: ClockState, dtSeconds: number): ClockState {
  if (!s.playing) return s
  const time = Math.min(s.duration, s.time + dtSeconds * s.speed)
  return { ...s, time, playing: time < s.duration }
}

/** Start playing. Pressing play at the end starts again from the beginning */
export function play(s: ClockState): ClockState {
  return { ...s, playing: true, time: s.time >= s.duration ? 0 : s.time }
}

export function seek(s: ClockState, time: number): ClockState {
  return { ...s, time: clamp(time, 0, s.duration) }
}
