import { useEffect } from 'react'
import { useCamera } from '../app/camera'

export function Toolbar() {
  const reset = useCamera((s) => s.reset)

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
    </div>
  )
}
