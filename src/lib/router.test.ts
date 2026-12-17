import { describe, expect, it } from 'vitest';
import { buildHash, parseHash } from './router';

describe('hash router', () => {
  it('defaults empty or unknown hashes to overview', () => {
    expect(parseHash('')).toEqual({ tab: 'overview' });
    expect(parseHash('#/')).toEqual({ tab: 'overview' });
    expect(parseHash('#/does-not-exist')).toEqual({ tab: 'overview' });
    expect(parseHash('#/evidence/not-a-study')).toEqual({ tab: 'evidence' });
  });

  it('parses valid tab, study and source routes', () => {
    expect(parseHash('#/matrix')).toEqual({ tab: 'matrix' });
    expect(parseHash('#/evidence/gu2014')).toEqual({ tab: 'evidence', study: 'gu2014' });
    expect(parseHash('#/evidence/sperfeld2010?source=spe-e1')).toEqual({
      tab: 'evidence',
      study: 'sperfeld2010',
      source: 'spe-e1',
    });
    expect(parseHash('#/hik?source=lep-e1')).toEqual({ tab: 'hik', source: 'lep-e1' });
  });

  it('drops invalid study and source identifiers', () => {
    expect(parseHash('#/evidence/gu2014x?source=missing-id')).toEqual({ tab: 'evidence' });
    expect(parseHash('#/overview?source=%E0%A4%A')).toEqual({ tab: 'overview' });
  });

  it('builds canonical hashes and round-trips', () => {
    expect(buildHash({ tab: 'overview' })).toBe('#/overview');
    expect(buildHash({ tab: 'evidence' })).toBe('#/evidence');
    expect(buildHash({ tab: 'evidence', study: 'gu2014' })).toBe('#/evidence/gu2014');
    expect(buildHash({ tab: 'matrix', study: 'gu2014' })).toBe('#/matrix');
    expect(buildHash({ tab: 'matrix', source: 'lep-d1' })).toBe('#/matrix?source=lep-d1');
    for (const state of [
      { tab: 'evidence', study: 'leprieur2008', source: 'lep-e1' } as const,
      { tab: 'meaning' } as const,
      { tab: 'hik', source: 'spe-e4' } as const,
    ]) {
      expect(parseHash(buildHash(state))).toEqual(state);
    }
  });
});
