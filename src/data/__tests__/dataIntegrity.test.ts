import { describe, expect, it } from 'vitest';
import { contrasts, dataset, evidence, getSource, hik, PILLARS, studies, supplementary } from '../studies';

describe('H-O-C-E study dataset integrity', () => {
  it('contains exactly 3 freshwater studies with complete H-O-C-E pillars', () => {
    expect(studies).toHaveLength(3);
    for (const s of studies) {
      expect(s.doiUrl).toMatch(/^https:\/\/doi\.org\/10\./);
      expect(s.pmcUrl).toMatch(/^https:\/\/pmc\.ncbi\.nlm\.nih\.gov\/articles\/PMC\d+\/$/);
      for (const p of PILLARS) {
        const entry = s.hoce[p.id];
        expect(entry.headline.length).toBeGreaterThan(20);
        expect(entry.details.length).toBeGreaterThanOrEqual(3);
        expect(entry.sourceIds.length).toBeGreaterThanOrEqual(1);
        for (const sid of entry.sourceIds) {
          const found = getSource(sid);
          expect(found, `Missing source ${sid}`).toBeDefined();
          expect(found!.source.quote.length).toBeGreaterThan(20);
          expect(found!.source.url).toMatch(/^https:\/\//);
        }
      }
    }
  });

  it('resolves every source ID referenced by contrasts and evidence panels', () => {
    for (const c of contrasts) {
      expect(c.sourceIds.length).toBeGreaterThanOrEqual(2);
      for (const sid of c.sourceIds) {
        expect(getSource(sid), `Missing contrast source ${sid}`).toBeDefined();
      }
    }
    const evIds = [
      ...Object.values(evidence.leprieur2008.sourceIds),
      ...Object.values(evidence.petruzzella2018.sourceIds),
      ...Object.values(evidence.cuthbert2018.sourceIds),
    ];
    for (const sid of evIds) {
      expect(getSource(sid), `Missing evidence source ${sid}`).toBeDefined();
    }
  });

  it('matches published quantitative totals for all three papers', () => {
    // Leprieur 2008 Table 2: human activity independent effects sum to 70.36%
    const humanSum = evidence.leprieur2008.partitioning
      .filter((r) => r.group === 'Human activity')
      .reduce((acc, r) => acc + r.effect, 0);
    expect(humanSum).toBeCloseTo(70.36, 2);
    expect(supplementary.leprieur2008.basins).toHaveLength(1055);

    // Petruzzella 2018 Table 2: 4 metrics x 5 treatments = 20 rows; bare vs vegetated = 72 mesocosms
    expect(evidence.petruzzella2018.monocultures).toHaveLength(20);
    const totalMesocosms = evidence.petruzzella2018.colonization.reduce((acc, r) => acc + r.total, 0);
    expect(totalMesocosms).toBe(72);

    // Cuthbert 2018 supplementary CSVs: 30 Exp 1 arenas, 7 Exp 2 prey ratios
    expect(evidence.cuthbert2018.frPoints).toHaveLength(30);
    expect(evidence.cuthbert2018.switching).toHaveLength(7);
  });

  it('matches archived Hi Knowledge network & Excel workbook counts', () => {
    expect(hik.network.nodes).toHaveLength(12);
    expect(hik.all.n).toBe(170);
    expect(hik.freshwater.n).toBe(20);
    expect(hik.freshwaterStudies).toHaveLength(20);
    expect(hik.freshwaterStudies.some((s) => s.excelRow === 95 && s.authors.includes('Leprieur'))).toBe(true);
    expect(dataset.hypothesis.id).toBe('BR');
  });
});
