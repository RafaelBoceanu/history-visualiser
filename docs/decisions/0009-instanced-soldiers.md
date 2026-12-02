# 0009: Instanced soldiers

- Date: 2026-12-01
- Status: Accepted

## Context
Formations of tens of thousands of men must read as individuals close up and
hold 60fps on a mid-range laptop.

## Decision
- Figures are built in code from simple shapes, one function per archetype
  (foot, mounted) with options per unit type. Each piece carries a body part,
  a material and a joint position as vertex attributes.
- Animation runs in the vertex shader from those attributes: walking, running,
  thrusting (front ranks of engaged units only) and idle sway. No skeletons.
- One instanced mesh per unit. One figure represents N men, chosen so the whole
  battle fits about 20,000 figures. Figures are drawn at 2x size. Both facts are
  shown on screen.
- Units switch between block and figures at 1,500 m in and 1,900 m out.
- Figures are stored in a seeded random order. Casualties hide figures from the
  end of that order, thinning the formation evenly and deterministically.
- Animation uses real time while playing, not battle time. Marching follows
  actual movement (above 0.1 m per battle-second), not just the keyframe state.

## Alternatives considered
- **CC0 or Blender models with baked vertex animation:** more detailed, but an
  asset pipeline for detail that is invisible at these distances.
- **Skinned meshes:** three.js does not instance skinned meshes efficiently.
- **One figure per man:** far beyond the frame budget.
- **True-scale figures:** about 3 pixels tall at normal viewing distances.

## Consequences
- Shadows use figure positions but not limb animation (the shadow pass does not
  run the custom vertex shader). Not noticeable at this scale.
- Figure layout runs on the CPU when time or level of detail changes. Moving it
  to the GPU is the next optimisation if profiling ever needs it.
- All figures of a type share one silhouette. Distinct cultures (Roman, Gallic,
  Numidian) would need more archetypes.
- GLSL lives in template strings, so TypeScript and ESLint cannot check it.
  Shader errors only appear in the browser console at runtime. When figures are
  missing but their shadows render, check the console first.