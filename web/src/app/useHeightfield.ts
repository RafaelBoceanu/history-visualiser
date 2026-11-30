import { useEffect, useState } from 'react'
import { loadTerrain } from '../data/loadTerrain'
import type { Heightfield } from '../engine/terrain'

export function useHeightfield(id: string): Heightfield | null {
  const [heightfield, setHeightfield] = useState<Heightfield | null>(null)
  useEffect(() => {
    let cancelled = false
    loadTerrain(id)
      .then((hf) => {
        if (!cancelled) setHeightfield(hf)
      })
      .catch((err: unknown) => console.error(err))
    return () => {
      cancelled = true
    }
  }, [id])
  return heightfield
}
