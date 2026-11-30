"""Build a battle heightmap from Copernicus GLO-30 elevation data.

Reads the anchor and terrain size from a scenario file, so that scenario becomes the single source of truth.

Usage (from tools/terrain):
    uv run build_terrain.py ..\\..\\web\\src\\data\\scenarios\\cannae.jsons
"""

import argparse
import json
import math
import urllib.error
import urllib.request
from pathlib import Path

import numpy as np
import rasterio
from rasterio.crs import CRS
from rasterio.merge import merge
from rasterio.transform import from_origin
from rasterio.warp import Resampling, reproject
from scipy.ndimage import gaussian_filter

GRID_SIZE = 513
SMOOTHING_SIGMA = 1.0 # in grid samples
MARGIN_DEGREES = 0.02
TILE_URL = "https://copernicus-dem-30m.s3.amazonaws.com/{name}/{name}.tif"
CACHE_DIR = Path(__file__).parent / ".cache"
OUTPUT_DIR = Path(__file__).parents[2] / "web" / "public" / "terrain"
ATTRIBUTION = (
    "Copernicus DEM GLO-30. © DLR e.V. 2010-2014 and © Airbus Defence and Space "
    "GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; "
    "all rights reserved."
)

def tile_name(lat: int, lon: int) -> str:
    ns = "N" if lat >= 0 else "S"
    ew = "E" if lon >= 0 else "W"
    return f"Copernicus_DSM_COG_10_{ns}{abs(lat):02d}_00_{ew}{abs(lon):03d}_00_DEM"

def fetch_tile(lat: int, lon: int) -> Path | None:
    """Download a 1x1 degree tile once and cache it. Returns None over open sea."""
    name = tile_name(lat, lon)
    path = CACHE_DIR / f"{name}.tif"
    if path.exists():
        return path
    CACHE_DIR.mkdir(exist_ok=True)
    print(f"Downloading {name}...")
    try:
        urllib.request.urlretrieve(TILE_URL.format(name=name), path)
    except urllib.error.HTTPError as err:
        if err.code in (403, 404):
            print(f"    No tile for {name}, treating it as sea level")
            return None
        raise
    return path

def needed_tiles(lat: float, lon: float, size_m: float):
    """Tiles and lon/lat bounds covering the area, with a margin for reprojection."""
    half = size_m / 2
    dlat = half / 111_320 + MARGIN_DEGREES
    dlon = half / (111_320 * math.cos(math.radians(lat))) + MARGIN_DEGREES
    lats = range(math.floor(lat - dlat), math.floor(lat + dlat) + 1)
    lons = range(math.floor(lon - dlon), math.floor(lon + dlon) + 1)
    tiles = [(a, b) for a in lats for b in lons]
    bounds = (lon - dlon, lat - dlat, lon + dlon, lat + dlat)
    return tiles, bounds

def build(scenario_path: Path) -> None:
    scenario = json.loads(scenario_path.read_text(encoding="utf-8"))
    terrain_id = scenario["terrain"]["id"]
    size_m = float(scenario["terrain"]["sizeMetres"])
    lat0 = float(scenario["anchor"]["lat"])
    lon0 = float(scenario["anchor"]["lon"])

    tiles, bounds = needed_tiles(lat0, lon0, size_m)
    paths = [p for p in (fetch_tile(a, b) for a, b in tiles) if p is not None]
    if not paths:
        raise SystemExit("No elevation tiles cover this area")

    datasets = [rasterio.open(p) for p in paths]
    try:
        mosaic, mosaic_transform = merge(datasets, bounds=bounds, nodata=0)
        src_crs = datasets[0].crs
    finally:
        for d in datasets:
            d.close()

    # Local Transverse Mercator centred on the anchor: (0, 0) is the anchor and 
    # the axes are true metres east and norht, matching the scenario schema
    dst_crs = CRS.from_proj4(
        f"+proj=tmerc +lat_0={lat0} +lon_0={lon0} +k=1 +x_0=0 +y_0=0 "
        "+ellps=WGS84 +units=m +no_defs"
    )

    # Sample centres sit exactly on the mesh vertices, from -half to +half.
    # Row 0 is the north edge, column 0 the west edge.
    spacing = size_m / (GRID_SIZE - 1)
    half = size_m / 2
    dst_transform = from_origin(-half - spacing / 2, half + spacing / 2, spacing, spacing)

    heights = np.zeros((GRID_SIZE, GRID_SIZE), dtype=np.float32)
    reproject(
        source=mosaic[0],
        destination=heights,
        src_transform=mosaic_transform,
        src_crs=src_crs,
        dst_transform=dst_transform,
        dst_crs=dst_crs,
        resampling=Resampling.bilinear,
    )
    heights = gaussian_filter(heights, sigma=SMOOTHING_SIGMA)

    lo, hi = float(heights.min()), float(heights.max())
    span = max(hi - lo, 1e-6)
    quantised = np.round((heights - lo) / span * 65535).astype("<u2")

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    (OUTPUT_DIR / f"{terrain_id}.bin").write_bytes(quantised.tobytes(order="C"))
    meta = {
        "id": terrain_id,
        "gridSize": GRID_SIZE,
        "sizeMetres": size_m,
        "minElevation": lo,
        "maxElevation": hi,
        "anchor": {"lat": lat0, "lon": lon0},
        "rowOrder": "north-to-south",
        "source": ATTRIBUTION,
    }
    (OUTPUT_DIR / f"{terrain_id}.json").write_text(
        json.dumps(meta, indent=2) + "\n", encoding="utf-8"
    )
    print(f"Wrote {terrain_id}: {GRID_SIZE}x{GRID_SIZE}, elevation {lo:.1f} to {hi:.1f} m")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("scenario", type=Path, help="Path to a scenario JSON file")
    build(parser.parse_args().scenario)
