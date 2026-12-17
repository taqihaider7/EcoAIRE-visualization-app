import { describe, expect, it } from 'vitest';
import { textFragmentUrl } from './textFragment';

const URL_BASE = 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2225436/';

describe('textFragmentUrl', () => {
  it('returns the plain URL for short quotes', () => {
    expect(textFragmentUrl(URL_BASE, 'too short text')).toBe(URL_BASE);
  });

  it('builds an encoded text fragment from the first five words', () => {
    const out = textFragmentUrl(URL_BASE, 'Native fish richness did not reduce non-native species in these basins');
    expect(out.startsWith(`${URL_BASE}#:~:text=`)).toBe(true);
    expect(out).toContain('Native%20fish%20richness%20did%20not');
    expect(out).not.toContain(' ');
  });

  it('strips curly quotes, splits at ellipsis, and escapes hyphens', () => {
    const out = textFragmentUrl(URL_BASE, '“Non-native species showed a strong negative relation … omitted text after”');
    const fragment = out.split('#:~:text=')[1];
    expect(fragment).toContain('Non%2Dnative%20species%20showed%20a');
    expect(fragment).not.toContain('“');
    expect(fragment).not.toContain('omitted');
  });

  it('adds an end anchor for long quotes and encodes reserved characters', () => {
    const out = textFragmentUrl(
      URL_BASE,
      'Alpha beta gamma delta epsilon zeta eta theta iota kappa lambda mu & end-sentence.',
    );
    const fragment = out.split('#:~:text=')[1];
    const [start, end] = fragment.split(',');
    expect(start).toBe('Alpha%20beta%20gamma%20delta%20epsilon');
    expect(end).toBe('lambda%20mu%20%26%20end%2Dsentence');
  });
});
