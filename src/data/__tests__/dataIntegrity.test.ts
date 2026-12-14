import { describe, expect, it } from 'vitest';
import { contrasts, dataset, evidence, getSource, hik, PILLARS, studies, supplementary } from '../studies';

describe('H-O-C-E study dataset integrity (strictly from Hi-K_Biotic_resistance.xlsx)', () => {
  it('contains 3 freshwater studies strictly from the Hi Knowledge Excel workbook with complete H-O-C-E pillars', () => {
    expect(studies).toHaveLength(3);
    const excelRows = studies.map((s) => s.hiKnowledge.excelRow).sort((a, b) => a - b);
    expect(excelRows).toEqual([71, 95, 144]);

    const verdicts = new Set(studies.map((s) => s.verdict));
    expect(verdicts).toEqual(new Set(['Questioned', 'Supported', 'Undecided']));

    for (const s of studies) {
      expect(s.hiKnowledge.inWorkbook).toBe(true);
      expect(s.doiUrl).toMatch(/^https:\/\/doi\.org\/10\./);
      const wbRow = hik.freshwaterStudies.find((r) => r.excelRow === s.hiKnowledge.excelRow);
      expect(wbRow, `Row #${s.hiKnowledge.excelRow} missing in Hi-K freshwater table`).toBeDefined();
      expect(wbRow!.verdict).toBe(s.verdict);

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
      ...Object.values(evidence.gu2014.sourceIds),
      ...Object.values(evidence.sperfeld2010.sourceIds),
      ...evidence.gu2014.fieldRegressions.map((r) => r.sourceId),
    ];
    for (const sid of evIds) {
      expect(getSource(sid), `Missing evidence source ${sid}`).toBeDefined();
    }
  });

  it('matches published quantitative statistics across all three papers', () => {
    // Leprieur 2008 (Row 95): Table 2 human activity sum = 70.36%, Dataset S1 = 1,055 basins
    const humanSum = evidence.leprieur2008.partitioning
      .filter((r) => r.group === 'Human activity')
      .reduce((acc, r) => acc + r.effect, 0);
    expect(humanSum).toBeCloseTo(70.36, 2);
    expect(supplementary.leprieur2008.basins).toHaveLength(1055);

    // Gu 2014 (Row 71): 5 river sites & 5 mesocosm richness levels (1.98 -> 0.38)
    expect(evidence.gu2014.sites).toHaveLength(5);
    expect(evidence.gu2014.mesocosmGrowth).toHaveLength(5);
    expect(evidence.gu2014.mesocosmGrowth[0].meanGrowth).toBe(1.98);
    expect(evidence.gu2014.mesocosmGrowth[4].meanGrowth).toBe(0.38);

    // Sperfeld 2010 (Row 144): Table 2 (13 regression rows) & Cryptomonas multiple regression = 0.68
    expect(evidence.sperfeld2010.regressions).toHaveLength(13);
    const cryptoR2Sum = evidence.sperfeld2010.cryptomonasVariance.reduce((acc, r) => acc + r.multipleR2, 0);
    expect(cryptoR2Sum).toBeCloseTo(0.68, 2);
  });

  it('matches archived Hi Knowledge network & Excel workbook totals', () => {
    expect(hik.network.nodes).toHaveLength(12);
    expect(hik.all.n).toBe(170);
    expect(hik.freshwater.n).toBe(20);
    expect(hik.freshwaterStudies).toHaveLength(20);
    expect(dataset.hypothesis.id).toBe('BR');
  });
});
