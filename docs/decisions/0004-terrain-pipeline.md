# 0004: Terrain pipeline

- Date: 2026-11-30
- Status: Accepted

## Context
Battles need real terrain that lines up with scenario coordinates (metres east
and north of an anchor) and loads quickly in the browser.

## Decision
- Source: Copernicus GLO-30 (30 m, global, free, no account).
- A Python tool (uv, rasterio) reads the anchor and size from the scenario file,
  reprojects to a local Transverse Mercator centred on the anchor, smooths, and
  writes a 513 x 513 grid.
- Format: raw little-endian 16-bit integers plus JSON metadata (elevation range,
  row order, attribution). Row 0 is north.
- Generated files are committed; downloaded tiles are cached and ignored.
- Modern terrain is used as-is after smoothing.
- The ground is shaded procedurally by height and slope, extending
  MeshStandardMaterial so standard lighting and shadows still apply.
- A vertical scale (default 2x) is shown on screen. Units are placed on the
  scaled surface.

## Alternatives considered
- **National 10 m models:** sharper, but a different source per battle.
- **16-bit PNG:** browsers decode through the canvas at 8 bits, causing visible steps.
- **8-bit PNG:** only 256 levels.
- **Photo textures:** richer close up, but they tile visibly and pull towards realism.
- **Hand-correcting the historical landscape now:** deferred until the water
  iteration, when the river is actually drawn.

## Consequences
- GLO-30 is a surface model and includes buildings and trees. Smoothing hides
  most of this in rural areas.
- The modern river course and modern earthworks remain until a correction step exists.
- The vertical scale must be labelled so it doesn't mislead viewers.