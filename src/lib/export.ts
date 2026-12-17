import type { Pillar, Study } from '../types/schema';

/** Quote a CSV cell and neutralise spreadsheet formula characters (=, +, -, @, tab, CR). */
export function escapeCsvCell(value: string): string {
  let s = String(value);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

export function buildHoceCsv(
  studies: Study[],
  pillars: { id: Pillar; name: string }[],
): string {
  const header = ['study_id', 'hik_row', 'short_name', 'year', 'doi', 'verdict', 'meaning_family', 'pillar', 'headline', 'details', 'sources'];
  const rows = [header.map(escapeCsvCell).join(',')];
  for (const s of studies) {
    for (const p of pillars) {
      const entry = s.hoce[p.id];
      const details = entry.details.map((d) => `${d.label}: ${d.value}`).join(' | ');
      const srcs = entry.sourceIds
        .map((id) => s.sources.find((x) => x.id === id))
        .filter((x): x is NonNullable<typeof x> => Boolean(x))
        .map((x) => `${x.label} (${x.section})`)
        .join('; ');
      rows.push(
        [
          s.id,
          String(s.hiKnowledge.excelRow),
          s.shortName,
          String(s.year),
          s.doi,
          s.verdict,
          s.meaningLabel,
          `${p.id} - ${p.name}`,
          entry.headline,
          details,
          srcs,
        ]
          .map(escapeCsvCell)
          .join(','),
      );
    }
  }
  return rows.join('\r\n') + '\r\n';
}

/** Trigger a browser download for text content (DOM-attached, delayed object-URL cleanup). */
export function downloadFile(filename: string, content: string, mime: string): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
