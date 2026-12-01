import { useMemo } from 'react'
import * as THREE from 'three'
import { FOG_COLOUR, SKY_ZENITH } from './palette'

const vertexShader = /* glsl */ `
    varying vec3 vDirection;
    
    void main() {
        vDirection = position;
        // Rotation only, no translation: the dome stays centred on the camera
        vec4 clip = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.0);
        // Depth at the far plane, so the sky is always behind everything else
        gl_Position = clip.xyww;
    }
`

const fragmentShader = /* glsl */ `
    uniform vec3 uZenith;
    uniform vec3 uHorizon;
    varying vec3 vDirection;
    
    void main() {
      float y = normalize(vDirection).y;
      vec3 colour = mix(uHorizon, uZenith, pow(clamp(y, 0.0, 1.0), 0.5));
      gl_FragColor = vec4(colour, 1.0);
      #include <colorspace_fragment>
    }
`

export function SkyDome() {
  const uniforms = useMemo(
    () => ({
      uZenith: { value: new THREE.Color(SKY_ZENITH) },
      uHorizon: { value: new THREE.Color(FOG_COLOUR) },
    }),
    [],
  )

  return (
    <mesh frustumCulled={false} renderOrder={-1}>
      <sphereGeometry args={[1, 32, 16]} />
      <shaderMaterial
        side={THREE.BackSide}
        depthWrite={false}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
      />
    </mesh>
  )
}
