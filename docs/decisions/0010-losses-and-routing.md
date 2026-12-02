# 0010: Showing losses and routing

- Date: 2026-12-02
- Status: Accepted

## Context
Losses and routs must be readable without captions, close up and from the overview,
while keeping scrubbing deterministic.

## Decision
- Fallen figures stay on the field, lying where they fell, darker, with no blood.
- Each figure's fall time is solved once from the piecewise-linear strength curve,
  using the same threshold as the standing-figure count. Fallen positions are
  therefore fixed and stored once; each frame only sets how many are shown.
- Fallen figures are stored in reverse survival order, so the fallen count is
  capacity minus standing figures. They remain after a unit leaves or is destroyed.
- Routing units scatter and turn away progressively over 10 minutes from the rout's
  start, derived from keyframes. Their blocks turn translucent at a distance.
- A formation's footprint orientation (axis) is tracked separately from where
  the men face. About-faces turn the men in place without pivoting the
  footprint, and the rear rank becomes the front. Real wheels still rotate it.
- Fallen figures do not cast shadows.

## Alternatives considered
- **Hiding casualties:** loses the most important visual record of the battle.
- **Recomputing fallen positions every frame:** expensive and unnecessary, since
  they never move.
- **Simulating the scatter frame by frame:** would break deterministic scrubbing.
- **Rotating the footprint with facing:** an about-face pivoted a kilometre-wide
  line around its centre, which no real formation does.

## Consequences
- Strength increases (reinforcements merging in) make fallen figures stand back
  up. Acceptable; reinforcements should normally be separate units.
- Fallen figures take memory per unit at full capacity, even if few fall.
- Authored strength should stay at 1 until contact. Otherwise fallen figures
  appear along the approach march. The editor should make this easy to get right.
- After an about-face, the front-rank fighting animation still uses the original
  front rank. Acceptable for routing units, which no longer fight.