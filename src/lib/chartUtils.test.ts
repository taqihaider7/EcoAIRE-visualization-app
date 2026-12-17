import { describe, expect, it } from 'vitest';
import { hik, supplementary } from '../data/studies';
import { computeBasinDomains, normalizeLongitude, type BasinRow } from './chartUtils';
import { POS } from '../components/HiKnowledgeExplorer';

describe('basin map scales', () => {
  const basins = supplementary.leprieur2008.basins as BasinRow[];

  it('wraps longitudes into [-180, 180)', () => {
    expect(normalizeLongitude(188.92)).toBeCloseTo(-171.08, 5);
    expect(normalizeLongitude(-180)).toBe(-180);
    expect(normalizeLongitude(180)).toBe(-180);
    expect(normalizeLongitude(0)).toBe(0);
    expect(normalizeLongitude(540)).toBe(-180);
  });

  it('covers every one of the 1,055 basins including high-latitude and antimeridian basins', () => {
    expect(basins).toHaveLength(1055);
    const { xDomain, yDomain } = computeBasinDomains(basins);
    for (const b of basins) {
      const lon = normalizeLongitude(b[0]);
      expect(lon).toBeGreaterThanOrEqual(xDomain[0]);
      expect(lon).toBeLessThanOrEqual(xDomain[1]);
      expect(b[1]).toBeGreaterThanOrEqual(yDomain[1]);
      expect(b[1]).toBeLessThanOrEqual(yDomain[0]);
    }
    // Previously clipped basins: Ellesmere (82.65 N) and Tchegitun (188.92 E).
    expect(yDomain[0]).toBeGreaterThan(82.65);
    expect(xDomain).toEqual([-180, 180]);
  });

  it('positions every Hi Knowledge hypothesis node', () => {
    for (const node of hik.network.nodes) {
      expect(POS[node.id], `Missing layout position for ${node.id}`).toBeDefined();
      const [x, y] = POS[node.id];
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThanOrEqual(760);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThanOrEqual(405);
    }
  });
});
