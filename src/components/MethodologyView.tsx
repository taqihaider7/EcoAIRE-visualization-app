import { Download, ExternalLink, FileJson, FileSpreadsheet } from 'lucide-react';
import { dataset, hypothesis, PILLARS, studies } from '../data/studies';
import { Card, SectionHeader, StudyDot } from './ui';

function triggerDownload(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function buildHoceCsv(): string {
  const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const header = ['study_id', 'hik_row', 'short_name', 'year', 'doi', 'verdict', 'meaning_family', 'pillar', 'headline', 'details', 'sources'];
  const rows = [header.join(',')];
  for (const s of studies) {
    for (const p of PILLARS) {
      const entry = s.hoce[p.id];
      const details = entry.details.map((d) => `${d.label}: ${d.value}`).join(' | ');
      const srcs = entry.sourceIds
        .map((id) => s.sources.find((x) => x.id === id))
        .filter(Boolean)
        .map((x) => `${x!.label} (${x!.section})`)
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
          .map(esc)
          .join(','),
      );
    }
  }
  return rows.join('\n') + '\n';
}

export function MethodologyView() {
  return (
    <div className="space-y-6">
      <SectionHeader eyebrow="Reproducibility" title="Methodology, exports & references">
        Extracted verbatim from Hi Knowledge Rows #95, #71, and #144.
      </SectionHeader>

      <div className="grid gap-5 lg:grid-cols-[1.45fr_1fr]">
        <Card className="p-6 text-sm leading-relaxed text-slate-700">
          <h3 className="font-serif text-lg font-semibold text-river-900">Protocol</h3>
          <ol className="mt-3 list-decimal space-y-2.5 pl-5">
            <li>
              <strong className="text-slate-900">Corpus:</strong> Parsed <code className="font-mono text-xs">Biology_v1.json</code> and{' '}
              <code className="font-mono text-xs">Hi-K_Biotic_resistance.xlsx</code> (170 total / 20 freshwater tests) via Python.
            </li>
            <li>
              <strong className="text-slate-900">Selection:</strong> Three pure freshwater workbook rows covering all three verdicts — #95
              Leprieur (2008), #71 Gu (2014), and #144 Sperfeld (2010).
            </li>
            <li>
              <strong className="text-slate-900">Traceability:</strong> Coded H–O–C–E claims with verbatim quotes, table/figure references, and
              DOIs in <code className="font-mono text-xs">hoce_studies.json</code> (verified by Vitest).
            </li>
            <li>
              <strong className="text-slate-900">Synthesis:</strong> Separated operational/scale differences from genuine shifts in hypothesis
              meaning.
            </li>
          </ol>
        </Card>

        <Card className="flex flex-col justify-between p-6">
          <div>
            <h3 className="font-serif text-lg font-semibold text-river-900">Export H–O–C–E data</h3>
            <div className="mt-4 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => triggerDownload('limnolens_hoce_studies.json', JSON.stringify(dataset, null, 2), 'application/json')}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-river-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-river-900 cursor-pointer"
              >
                <FileJson className="h-4 w-4" /> Download JSON <Download className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => triggerDownload('limnolens_hoce_matrix.csv', buildHoceCsv(), 'text/csv;charset=utf-8')}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-river-700 transition hover:bg-river-50 cursor-pointer"
              >
                <FileSpreadsheet className="h-4 w-4" /> Download CSV <Download className="h-4 w-4" />
              </button>
            </div>
          </div>
          <p className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-500">
            Raw Hi Knowledge files and scripts live under <code className="font-mono">data/</code>; full methodology in{' '}
            <code className="font-mono">docs/methodology.md</code>.
          </p>
        </Card>
      </div>

      <Card className="p-6">
        <h3 className="font-serif text-lg font-semibold text-river-900">References</h3>
        <ul className="mt-3 space-y-3.5 text-sm text-slate-700">
          {studies.map((s) => (
            <li key={s.id} className="flex items-start gap-2.5">
              <span className="mt-1.5">
                <StudyDot color={s.color} size={8} />
              </span>
              <div>
                <p>
                  <strong>{s.authors}</strong> ({s.year}). {s.title}. <em>{s.journal}</em>.{' '}
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] text-slate-600">
                    Row #{s.hiKnowledge.excelRow} · {s.verdict}
                  </span>
                </p>
                <div className="mt-1 flex flex-wrap gap-3 font-mono text-xs">
                  <a href={s.doiUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-river-700 hover:underline">
                    https://doi.org/{s.doi} <ExternalLink className="h-3 w-3" />
                  </a>
                  {s.fullTextUrl && (
                    <a href={s.fullTextUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-river-700 hover:underline">
                      {s.fullTextLabel} <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>
            </li>
          ))}
          <li className="border-t border-slate-100 pt-3 text-xs text-slate-500">
            Elton CS (1958) <em>The Ecology of Invasions by Animals and Plants</em> · Jeschke JM &amp; Heger T (2018){' '}
            <a href={hypothesis.hiKnowledgeUrl} target="_blank" rel="noreferrer" className="font-mono text-river-700 hover:underline">
              hi-knowledge.org/invasion-biology
            </a>
          </li>
        </ul>
      </Card>
    </div>
  );
}
