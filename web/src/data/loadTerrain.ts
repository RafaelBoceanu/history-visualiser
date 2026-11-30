import {
  decodeHeightfield,
  type Heightfield,
  type TerrainMeta,
} from '../engine/terrain'

export async function loadTerrain(id: string): Promise<Heightfield> {
  const [metaRes, binRes] = await Promise.all([
    fetch(`/terrain/${id}.json`),
    fetch(`/terrain/${id}.bin`),
  ])
  if (!metaRes.ok || !binRes.ok) throw new Error(`Terrain "${id}" not found`)
  const meta = (await metaRes.json()) as TerrainMeta
  return decodeHeightfield(await binRes.arrayBuffer(), meta)
}
