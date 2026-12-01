import { describe, expect, it } from 'vitest'
import { advance, play, seek, type ClockState } from './clock'

const base: ClockState = { time: 0, duration: 100, playing: true, speed: 10 }

describe('clock', () => {
  it('advances by real time multiplied by speed', () => {
    expect(advance(base, 1).time).toBe(10)
  })

  it('stops and pauses at the end', () => {
    const s = advance({ ...base, time: 95 }, 1)
    expect(s.time).toBe(100)
    expect(s.playing).toBe(false)
  })

  it('does not move while paused', () => {
    const paused = { ...base, playing: false }
    expect(advance(paused, 1)).toBe(paused)
  })

  it('clamps seeks to the timeline', () => {
    expect(seek(base, -5).time).toBe(0)
    expect(seek(base, 500).time).toBe(100)
  })

  it('restarts when played from the end', () => {
    const s = play({ ...base, time: 100, playing: false })
    expect(s.time).toBe(0)
    expect(s.playing).toBe(true)
  })
})
