import * as THREE from 'three'
import { drapeFootprintInto, type Footprint } from '../engine/formation'
import { sampleHeight, type Heightfield } from '../engine/terrain'
import { toWorldInto } from './coords'

const LIFT = 2 // metres above the ground, to avoid flickering against the terrain

export interface BlockGeometry {
  geometry: THREE.BufferGeometry
  cols: number
  rows: number
  /** Scratch space for engine coordinates, reused every frame */
  points: Float32Array
}

export function createBlockGeometry(
  cols: number,
  rows: number,
  colour: string,
): BlockGeometry {
  const count = (cols + 1) * (rows + 1)
  const body = new THREE.Color(colour)
  const front = body.clone().lerp(new THREE.Color('#ffffff'), 0.55)
  const colours = new Float32Array(count * 3)
  for (let v = 0; v < count; v++) {
    const c = v <= cols ? front : body // row 0 is the front edge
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

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute(
    'position',
    new THREE.BufferAttribute(new Float32Array(count * 3), 3),
  )
  geometry.setAttribute('color', new THREE.BufferAttribute(colours, 3))
  geometry.setIndex(indices)
  return { geometry, cols, rows, points: new Float32Array(count * 3) }
}

export function updateBlockGeometry(
  block: BlockGeometry,
  footprint: Footprint,
  hf: Heightfield,
  verticalScale: number,
): void {
  const { geometry, cols, rows, points } = block
  drapeFootprintInto(
    footprint,
    (e, n) => sampleHeight(hf, e, n),
    cols,
    rows,
    points,
  )
  const position = geometry.getAttribute('position') as THREE.BufferAttribute
  const out = position.array as Float32Array
  for (let i = 0; i < points.length; i += 3) {
    toWorldInto(
      out,
      i,
      points[i] ?? 0,
      points[i + 1] ?? 0,
      (points[i + 2] ?? 0) + LIFT,
      hf.minElevation,
      verticalScale,
    )
  }
  position.needsUpdate = true
  geometry.computeVertexNormals()
  geometry.computeBoundingSphere()
}
