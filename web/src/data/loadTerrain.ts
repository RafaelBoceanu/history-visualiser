import {
  decodeHeightfield,
  featherEdges,
  type Heightfield,
  type TerrainMeta,
} from '../engine/terrain'

const FEATHER_METRES = 400

export async function loadTerrain(id: string): Promise<Heightfield> {
  const [metaRes, binRes] = await Promise.all([
    fetch(`/terrain/${id}.json`),
    fetch(`/terrain/${id}.bin`),
  ])
  if (!metaRes.ok || !binRes.ok) throw new Error(`Terrain "${id}" not found`)
  const meta = (await metaRes.json()) as TerrainMeta
  return featherEdges(
    decodeHeightfield(await binRes.arrayBuffer(), meta),
    FEATHER_METRES,
  )
}
