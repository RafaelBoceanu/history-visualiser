import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import CustomShaderMaterial from 'three-custom-shader-material'
import type { Heightfield } from '../engine/terrain'
import { terrainFragment, terrainVertex } from './terrainShader'

interface TerrainProps {
  heightfield: Heightfield
  verticalScale: number
}

export function Terrain({ heightfield, verticalScale }: TerrainProps) {
  const geometry = useMemo(() => {
    const { gridSize, sizeMetres, heights, minElevation, maxElevation } =
      heightfield
    const g = new THREE.PlaneGeometry(
      sizeMetres,
      sizeMetres,
      gridSize - 1,
      gridSize - 1,
    )
    // After this rotation, the plane's first row is the north edge, matching the heightmap.
    g.rotateX(-Math.PI / 2)

    const position = g.getAttribute('position')
    const height01 = new Float32Array(position.count)
    const span = Math.max(maxElevation - minElevation, 1e-6)
    for (let i = 0; i < position.count; i++) {
      const h = heights[i] ?? minElevation
      position.setY(i, (h - minElevation) * verticalScale)
      height01[i] = (h - minElevation) / span
    }
    g.setAttribute('aHeight01', new THREE.BufferAttribute(height01, 1))
    g.computeVertexNormals()
    return g
  }, [heightfield, verticalScale])

  useEffect(() => () => geometry.dispose(), [geometry])

  const OUTER_SIZE = 200000 // metres; far beyond the fog

  const ground = useMemo(() => {
    const g = new THREE.PlaneGeometry(OUTER_SIZE, OUTER_SIZE)
    g.rotateX(-Math.PI / 2)
    // Same shader as the terrain: lowest height band, flat, so it blends at the join
    g.setAttribute(
      'aHeight01',
      new THREE.BufferAttribute(new Float32Array(4), 1),
    )
    return g
  }, [])

  useEffect(() => () => ground.dispose(), [ground])

  return (
    <>
      <mesh geometry={geometry} castShadow receiveShadow>
        <CustomShaderMaterial
          baseMaterial={THREE.MeshStandardMaterial}
          vertexShader={terrainVertex}
          fragmentShader={terrainFragment}
          roughness={0.95}
        />
      </mesh>
      <mesh geometry={ground} position-y={-2} receiveShadow>
        <CustomShaderMaterial
          baseMaterial={THREE.MeshStandardMaterial}
          vertexShader={terrainVertex}
          fragmentShader={terrainFragment}
          roughness={0.95}
          polygonOffset
          polygonOffsetFactor={4}
          polygonOffsetUnits={4}
        />
      </mesh>
    </>
  )
}
