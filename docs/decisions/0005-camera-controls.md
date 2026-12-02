# 0005: Camera controls and ground clearance

- Date: 2026-11-30
- Status: Accepted

## Context
Viewers need to explore an 8 km battlefield without losing the map or clipping
into the ground, and narration events will need to move the camera smoothly.

## Decision
- Use drei's CameraControls (camera-controls) for built-in smooth transitions,
  boundaries and damping.
- Map-style input: left-drag pans along the ground, right-drag rotates, scroll
  zooms to the cursor. WASD or arrows pan, Q/E rotate.
- Keep the camera above ground by sampling the heightfield under it each frame.
- Camera commands go through a Zustand store as { e, n, distance }, matching a
  scenario event's focus. The store holds commands, not the controls object.

## Alternatives considered
- **OrbitControls:** simpler, but fly-to animations would have to be written by hand.
- **camera-controls collider meshes:** raycasting about 500k triangles every frame
  is far more expensive than one heightfield sample.
- **Passing the controls object around:** couples UI code to three.js.

## Consequences
- Narration events (iteration 10) can drive the camera with no new camera code.
- Ground clearance relies on the heightfield, so anything not in it (later,
  trees or buildings) is not collided with. That is acceptable for this kind of viewer.

  ## Updates

### 2026-12-02: camera-controls API change
The installed camera-controls version removed `verticalDragToForward`. Map-style
left-drag panning is now `mouseButtons.left = ACTION.SCREEN_PAN`, which replaces
both `ACTION.TRUCK` and `verticalDragToForward = true`. Behaviour is unchanged.
Found through a console warning; the old property was silently ignored.