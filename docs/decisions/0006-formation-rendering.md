# 0006: Formation rendering as draped footprints

- Date: 2026-11-30
- Status: Accepted

## Context
Formations can be over a kilometre wide on uneven ground. Blocks must stay
readable from far away and remain the distant view once individual soldiers exist.

## Decision
- Each formation is a thin tile draped over the terrain: a grid of points
  sampled from the heightfield, roughly every 25 m, generated on the CPU.
- A lighter band along the front edge shows facing.
- Commanders are flags, not blocks.
- Labels show the name and current strength with its range, rounded to the
  nearest 100. Clicking a label flies the camera to the unit.

## Alternatives considered
- **Flat boxes:** float or sink across kilometre-wide formations on slopes.
- **Tall boxes:** height is invisible at battlefield scale and adds clutter.
- **Draping in a vertex shader:** faster for many units, but unnecessary at
  current unit counts. Kept as a later optimisation.

## Consequences
- Geometry is rebuilt when a unit moves. Cheap for tens of units; revisit if
  profiling shows otherwise once units animate every frame.
- Tiles look paper-thin at very low camera angles, which is acceptable for a
  distant view.