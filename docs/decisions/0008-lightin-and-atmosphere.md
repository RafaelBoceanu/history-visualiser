# 0008: Lighting and atmosphere

- Date: 2026-12-01
- Status: Accepted

## Context
The scene must look finished while holding 60fps on a mid-range laptop, across
zoom levels from 8 km down to a few hundred metres.

## Decision
- One directional sun (low, east-south-east) plus a hemisphere light.
- The shadow area follows the camera target and scales with zoom in
  power-of-two steps, snapped to whole texels to prevent shimmer. Normal
  bias scales with texel size.
- A custom gradient sky dome whose horizon colour equals the fog colour.
- Linear fog whose distances scale with camera distance every frame.
- The outer 400 m of terrain is feathered to minimum elevation at load time
  and meets a flat ground plane that uses the same shader.
- Post-processing: AgX tone mapping (renderer tone mapping off), light colour
  grade, vignette, optional tilt-shift.
- Ambient occlusion deferred to the soldier iteration.

## Alternatives considered
- **One shadow map over the whole map:** about 2 m per texel, too coarse for figures.
- **Cascaded shadow maps:** best quality, but much more complex than needed here.
- **drei's physical Sky:** unaffected by fog, so the horizon never matches.
- **Fixed fog distances:** wrong at most zoom levels.
- **ACES tone mapping:** shifts saturated reds towards orange, which distorts side colours.

## Consequences
- The terrain's outer 400 m is not true elevation, so battlefield content
  should stay inside it.
- Shadow sharpness depends on zoom: sharp close up, soft from far away.