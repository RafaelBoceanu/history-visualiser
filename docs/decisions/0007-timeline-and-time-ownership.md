# 0007: Timeline and time ownership

- Date: 2026-11-30
- Status: Accepted

## Context
During playback, time changes every frame. Where it lives decides what
re-renders, and therefore whether playback stays at 60fps.

## Decision
- Time lives in a Zustand store. One component advances it each frame using
  pure clock functions (advance, play, seek) from the engine.
- 3D components read time with getState() inside useFrame and update geometry,
  transforms and label text directly, without React re-renders.
- Only the timeline bar subscribes to time and re-renders.
- Unit state is a pure function of time, interpolated from keyframes: linear
  for position, size and strength, shortest arc for facing, stepped for state.
- Block geometry is sized once per unit and updated in place every frame.
- Frame time is capped at 0.1 s.

## Alternatives considered
- **React state:** re-renders the whole scene every frame.
- **Subscribing every unit to the store:** re-renders every unit every frame.
- **Stepping positions frame by frame:** makes scrubbing backwards impossible
  and results depend on frame rate.

## Consequences
- Scrubbing is deterministic: any time always produces the same scene.
- 3D components mix React (structure) with imperative updates (motion), so
  that boundary must stay clear.
- The what-if simulation, which is stateful by nature, must stay separate from playback.