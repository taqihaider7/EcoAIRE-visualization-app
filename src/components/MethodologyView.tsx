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
    <div className="space-y-8">
      <SectionHeader eyebrow="Reproducibility & references" title="Methodology, extracted data & sources">
        Every claim, statistical result, and quote is extracted verbatim from the three selected freshwater publications in{' '}
        <code className="whitespace-nowrap font-mono text-xs">Hi-K_Biotic_resistance.xlsx</code> (Rows #71, #95, and #144).
      </SectionHeader>

      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <Card className="space-y-4 p-6 text-[15px] leading-relaxed text-slate-700">
          <h3 className="font-serif text-xl font-semibold text-river-900">Extraction & comparison protocol</h3>
          <ol className="list-decimal space-y-3 pl-5">
            <li>
              <strong className="text-slate-900">Hypothesis & workbook baseline:</strong> Selected the <em>Biotic Resistance Hypothesis (BR)</em> from the Hi Knowledge Invasion Biology Hypothesis Network (<code className="font-mono text-xs">Biology_v1.json</code>) and parsed its official Excel workbook (<code className="font-mono text-xs">Hi-K_Biotic_resistance.xlsx</code>, n = 170 global tests, n = 20 freshwater tests) with a standalone Python script.
            </li>
            <li>
              <strong className="text-slate-900">Strictly-from-workbook freshwater selection:</strong> Selected three pure freshwater rows spanning all three official Hi Knowledge verdicts: <strong>Row 95 — Leprieur et al. (2008)</strong> (<em>Questioned</em>, global river basins, fishes), <strong>Row 71 — Gu et al. (2014)</strong> (<em>Supported</em>, Pearl River & lab mesocosms, fishes), and <strong>Row 144 — Sperfeld et al. (2010)</strong> (<em>Undecided</em>, laboratory microcosms, phytoplankton & rotifer herbivore).
            </li>
            <li>
              <strong className="text-slate-900">H–O–C–E extraction & traceability:</strong> Extracted verbatim passages, table values, and figure results from the full published PDFs (plus archived <code className="font-mono text-xs">Dataset S1</code> for Leprieur 2008) into <code className="font-mono text-xs">data/processed/hoce_studies.json</code>, verified by automated Vitest integrity tests.
            </li>
            <li>
              <strong className="text-slate-900">Measurement vs. meaning decomposition:</strong> Distinguished measurement/scale shifts (Leprieur global basin richness vs. Gu local biomass & growth) from genuine conceptual shifts (pre-establishment richness vs. post-establishment biomass suppression vs. multi-trophic herbivory and functional traits in Sperfeld 2010).
            </li>
          </ol>
        </Card>

        <Card className="flex flex-col justify-between p-6">
          <div>
            <h3 className="font-serif text-xl font-semibold text-river-900">Export extracted materials</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Download the complete structured H–O–C–E extraction (including Hi-K row IDs, verbatim quotes, DOIs, and transcribed table
              statistics) for independent review.
            </p>
            <div className="mt-5 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => triggerDownload('hoce_biotic_resistance_studies.json', JSON.stringify(dataset, null, 2), 'application/json')}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-river-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-river-900 cursor-pointer"
              >
                <FileJson className="h-4 w-4" /> Download structured JSON <Download className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => triggerDownload('hoce_biotic_resistance_matrix.csv', buildHoceCsv(), 'text/csv;charset=utf-8')}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-river-700 transition hover:bg-river-50 cursor-pointer"
              >
                <FileSpreadsheet className="h-4 w-4" /> Download H–O–C–E matrix (CSV) <Download className="h-4 w-4" />
              </button>
            </div>
          </div>
          <p className="mt-5 border-t border-slate-100 pt-3 text-xs text-slate-500">
            Archived Hi Knowledge workbooks, Leprieur Dataset S1, and Python processing scripts live in <code className="font-mono">data/</code>.
            Subscription PDFs are not redistributed in the repository; only short verbatim scholarly quotes and transcribed table values are stored.
          </p>
        </Card>
      </div>

      <Card className="p-6">
        <h3 className="font-serif text-xl font-semibold text-river-900">References</h3>
        <ul className="mt-4 space-y-4 text-sm leading-relaxed text-slate-700">
          {studies.map((s) => (
            <li key={s.id} className="flex items-start gap-2.5">
              <span className="mt-1.5">
                <StudyDot color={s.color} size={9} />
              </span>
              <div>
                <p>
                  <strong>{s.authors}</strong> ({s.year}). {s.title}. <em>{s.journal}</em>.{' '}
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] text-slate-600">
                    Hi-K Row #{s.hiKnowledge.excelRow} · {s.verdict}
                  </span>
                </p>
                <div className="mt-1 flex flex-wrap gap-3 font-mono text-xs">
                  <a href={s.doiUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-river-700 hover:underline">
                    https://doi.org/{s.doi} <ExternalLink className="h-3 w-3" />
                  </a>
                  {s.fullTextUrl && (
                    <a href={s.fullTextUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-river-700 hover:underline">
                      {s.fullTextLabel ?? 'Full text'} <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>
            </li>
          ))}
          <li className="border-t border-slate-100 pt-3 text-slate-600">
            <strong>Elton CS</strong> (1958). <em>The Ecology of Invasions by Animals and Plants</em>. Methuen, London.
          </li>
          <li className="text-slate-600">
            <strong>Jeschke JM, Heger T</strong> (eds.) (2018). <em>Invasion Biology: Hypotheses and Evidence</em>. CABI, Wallingford.{' '}
            <a href={hypothesis.hiKnowledgeUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-mono text-xs text-river-700 hover:underline">
              hi-knowledge.org/invasion-biology <ExternalLink className="h-3 w-3" />
            </a>
          </li>
        </ul>
      </Card>
    </div>
  );
}
