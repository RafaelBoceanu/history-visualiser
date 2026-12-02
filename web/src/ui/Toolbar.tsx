import { useEffect } from 'react'
import { useCamera } from '../app/camera'
import { useSettings } from '../app/settings'

export function Toolbar() {
  const reset = useCamera((s) => s.reset)
  const miniature = useSettings((s) => s.miniature)
  const setMiniature = useSettings((s) => s.setMiniature)

  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      if (ev.code === 'KeyR' && !(ev.target instanceof HTMLInputElement))
        reset()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [reset])

  return (
    <div className="toolbar">
      <button onClick={reset}>Reset view (R)</button>
      <div className="hint">
        Drag to pan, right-drag to rotate, scroll to zoom
        <br />
        WASD or arrows to pan, Q/E to rotate
      </div>
      <label className="toggle">
        <input
          type="checkbox"
          checked={miniature}
          onChange={(ev) => setMiniature(ev.target.checked)}
        />
        Miniature effect
      </label>
    </div>
  )
}
