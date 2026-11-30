export const terrainVertex = /* glsl */ `
  attribute float aHeight01;
  varying float vHeight01;
  varying float vSlope;
  varying vec3 vWorldPos;

  void main() {
    vHeight01 = aHeight01;
    vSlope = 1.0 - normalize(normal).y;
    vWorldPos = (modelMatrix * vec4(position, 1.0)).xyz;
  }
`

export const terrainFragment = /* glsl */ `
  varying float vHeight01;
  varying float vSlope;
  varying vec3 vWorldPos;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p *= 2.0;
      a *= 0.5;
    }
    return v;
  }

  // Colours are picked in sRGB; lighting works in linear space.
  vec3 srgb(vec3 c) { return pow(c, vec3(2.2)); }

  void main() {
    vec3 lowGrass = srgb(vec3(0.42, 0.53, 0.30));
    vec3 dryGrass = srgb(vec3(0.62, 0.60, 0.38));
    vec3 earth    = srgb(vec3(0.55, 0.43, 0.30));
    vec3 rock     = srgb(vec3(0.50, 0.47, 0.43));

    float patches = fbm(vWorldPos.xz * 0.004);
    float detail  = fbm(vWorldPos.xz * 0.05);

    vec3 colour = mix(lowGrass, dryGrass, smoothstep(0.2, 0.8, vHeight01 + (patches - 0.5) * 0.4));
    colour = mix(colour, earth, smoothstep(0.08, 0.2, vSlope + (detail - 0.5) * 0.05));
    colour = mix(colour, rock, smoothstep(0.25, 0.45, vSlope));
    colour *= 0.9 + 0.2 * detail;

    csm_DiffuseColor = vec4(colour, 1.0);
  }
`
