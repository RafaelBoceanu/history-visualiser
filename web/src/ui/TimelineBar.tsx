import { useEffect } from 'react'
import { useTimeline } from '../app/timeline'
import { formatClock } from './format'

const SPEEDS = [30, 60, 120, 300, 600]

const speedLabel = (s: number) =>
  `1 s = ${s >= 60 ? `${s / 60} min` : `${s} s`}`

/** The only component that re-renders as time changes */
export function TimelineBar() {
  const { time, duration, playing, speed, toggle, seek, setSpeed } =
    useTimeline()

  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      if (ev.code !== 'Space') return
      const t = ev.target
      if (
        t instanceof HTMLButtonElement ||
        t instanceof HTMLInputElement ||
        t instanceof HTMLSelectElement
      ) {
        return
      }
      ev.preventDefault()
      toggle()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [toggle])

  return (
    <div className="timeline">
      <button onClick={toggle}>{playing ? 'Pause' : 'Play'}</button>
      <input
        type="range"
        min={0}
        max={duration}
        step="any"
        value={time}
        onChange={(ev) => seek(Number(ev.target.value))}
      />
      <span className="timeline-time">
        {formatClock(time)} / {formatClock(duration)}
      </span>
      <select
        value={speed}
        onChange={(ev) => setSpeed(Number(ev.target.value))}
      >
        {SPEEDS.map((s) => (
          <option key={s} value={s}>
            {speedLabel(s)}
          </option>
        ))}
      </select>
    </div>
  )
}
