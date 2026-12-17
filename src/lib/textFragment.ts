/** Build a Text Fragment link (#:~:text=start,end) so supporting browsers highlight the passage. */
export function textFragmentUrl(url: string, quote: string): string {
  const segment = quote.split('…')[0].replace(/[“”‘’"]/g, '').trim();
  const words = segment.split(/\s+/).filter(Boolean);
  if (words.length < 4) return url;
  const enc = (s: string) => encodeURIComponent(s).replace(/-/g, '%2D');
  const start = words.slice(0, 5).join(' ');
  const end = words.length > 10 ? words.slice(-4).join(' ').replace(/[.,;:]$/, '') : '';
  return `${url}#:~:text=${enc(start)}${end ? ',' + enc(end) : ''}`;
}
