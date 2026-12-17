/** Basin rows are stored as [lon, lat, level, name]. */
export type BasinRow = [number, number, number, string];

/** Wrap a longitude into [-180, 180). */
export function normalizeLongitude(lon: number): number {
  return ((((lon + 180) % 360) + 360) % 360) - 180;
}

export interface BasinDomains {
  xDomain: [number, number];
  yDomain: [number, number];
}

/**
 * Compute padded lon/lat domains covering every basin.
 * Longitudes are wrapped first so antimeridian basins stay on the map.
 */
export function computeBasinDomains(basins: BasinRow[]): BasinDomains {
  let minLon = Infinity;
  let maxLon = -Infinity;
  let minLat = Infinity;
  let maxLat = -Infinity;
  for (const b of basins) {
    const lon = normalizeLongitude(b[0]);
    if (lon < minLon) minLon = lon;
    if (lon > maxLon) maxLon = lon;
    if (b[1] < minLat) minLat = b[1];
    if (b[1] > maxLat) maxLat = b[1];
  }
  if (!Number.isFinite(minLon)) {
    return { xDomain: [-180, 180], yDomain: [75, -57] };
  }
  // Keep the full longitude range for a world map; wrap + pad latitude to fit all basins.
  return {
    xDomain: [-180, 180],
    yDomain: [Math.ceil(maxLat) + 3, Math.floor(minLat) - 3],
  };
}
