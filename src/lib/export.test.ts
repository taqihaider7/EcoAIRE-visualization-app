import { describe, expect, it } from 'vitest';
import { PILLARS, studies } from '../data/studies';
import { buildHoceCsv, escapeCsvCell } from './export';
import { buildBibtex, buildRis } from './cite';

describe('CSV export', () => {
  it('escapes quotes and neutralises formula-leading characters', () => {
    expect(escapeCsvCell('plain')).toBe('"plain"');
    expect(escapeCsvCell('a "quoted" value')).toBe('"a ""quoted"" value"');
    for (const risky of ['=SUM(A1:A2)', '+1', '-2', '@cmd', '\tindented', '\rcarriage']) {
      expect(escapeCsvCell(risky).startsWith('"\'')).toBe(true);
    }
    expect(escapeCsvCell('100% safe')).toBe('"100% safe"');
  });

  it('exports one header plus 12 H-O-C-E rows with CRLF line endings', () => {
    const csv = buildHoceCsv(studies, PILLARS);
    const lines = csv.split('\r\n');
    expect(lines).toHaveLength(1 + studies.length * 4 + 1); // trailing CRLF produces a final empty element
    expect(lines[0]).toContain('"study_id","hik_row"');
    expect(csv).toContain('"leprieur2008","95"');
    expect(csv).toContain('"gu2014","71"');
    expect(csv).toContain('"sperfeld2010","144"');
    expect(csv).toContain('"H - Hypothesis"');
    expect(csv).not.toContain('\n\n');
  });
});

describe('citation exports', () => {
  it('produces BibTeX entries for all three studies', () => {
    const bib = buildBibtex(studies);
    expect(bib.match(/@article\{/g)).toHaveLength(3);
    for (const s of studies) {
      expect(bib).toContain(s.title);
      expect(bib).toContain(s.doi);
    }
  });

  it('produces RIS records for all three studies', () => {
    const ris = buildRis(studies);
    expect(ris.match(/TY {2}- JOUR/g)).toHaveLength(3);
    expect(ris.match(/ER {2}- /g)).toHaveLength(3);
    for (const s of studies) expect(ris).toContain(`DO  - ${s.doi}`);
  });
});
