import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { drapeFootprint } from '../engine/formation'
import { sampleHeight, type Heightfield } from '../engine/terrain'
import type { Keyframe } from '../schema/scenario'
import { toWorld } from './coords'

const LIFT = 2 // metres above the ground, to avoid flickering against the terrain
const FRONT_BAND = 15 // metres of lighter colour along the front edge

interface FormationBlockProps {
  keyframe: Keyframe
  colour: string
  heightfield: Heightfield
  verticalScale: number
}

export function FormationBlock({
  keyframe,
  colour,
  heightfield,
  verticalScale,
}: FormationBlockProps) {
  const geometry = useMemo(() => {
    const grid = drapeFootprint(keyframe, (e, n) =>
      sampleHeight(heightfield, e, n),
    )
    const { cols, rows, points } = grid
    const count = (cols + 1) * (rows + 1)
    const positions = new Float32Array(count * 3)
    const colours = new Float32Array(count * 3)
    const body = new THREE.Color(colour)
    const front = body.clone().lerp(new THREE.Color('#ffffff'), 0.55)
    const band = Math.min(FRONT_BAND, keyframe.depth * 0.25)

    for (let v = 0; v < count; v++) {
      const e = points[v * 3] ?? 0
      const n = points[v * 3 + 1] ?? 0
      const h = points[v * 3 + 2] ?? 0
      const [x, y, z] = toWorld(
        e,
        n,
        h + LIFT,
        heightfield.minElevation,
        verticalScale,
      )
      positions.set([x, y, z], v * 3)
      const row = Math.floor(v / (cols + 1))
      const fromFront = (row / rows) * keyframe.depth
      const c = fromFront <= band ? front : body
      colours.set([c.r, c.g, c.b], v * 3)
    }

    const indices: number[] = []
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const a = r * (cols + 1) + c
        const b = a + 1
        const d = a + (cols + 1)
        indices.push(a, d, b, b, d, d + 1)
      }
    }

    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    g.setAttribute('color', new THREE.BufferAttribute(colours, 3))
    g.setIndex(indices)
    g.computeVertexNormals()
    return g
  }, [keyframe, colour, heightfield, verticalScale])

  useEffect(() => () => geometry.dispose(), [geometry])

  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial
        vertexColors
        roughness={0.8}
        polygonOffset
        polygonOffsetFactor={-4}
        polygonOffsetUnits={-4}
      />
    </mesh>
  )
}
