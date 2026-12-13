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
  const header = ['study_id', 'short_name', 'year', 'doi', 'verdict', 'meaning_family', 'pillar', 'headline', 'details', 'sources'];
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
        [s.id, s.shortName, String(s.year), s.doi, s.verdict, s.meaningLabel, `${p.id} - ${p.name}`, entry.headline, details, srcs]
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
        Every claim, number, and quote in this application is extracted directly from open-access full texts and archived Hi Knowledge source files.
      </SectionHeader>

      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <Card className="space-y-4 p-6 text-[15px] leading-relaxed text-slate-700">
          <h3 className="font-serif text-xl font-semibold text-river-900">Extraction & comparison protocol</h3>
          <ol className="list-decimal space-y-3 pl-5">
            <li>
              <strong className="text-slate-900">Hypothesis selection:</strong> Selected the <em>Biotic Resistance Hypothesis (BR)</em> from the Hi Knowledge Invasion Biology Hypothesis Network (<code className="font-mono text-xs">Biology_v1.json</code>) and parsed its expert-annotated workbook (<code className="font-mono text-xs">Hi-K_Biotic_resistance.xlsx</code>, n = 170 global tests, n = 20 freshwater tests) with a standalone Python script.
            </li>
            <li>
              <strong className="text-slate-900">Publication selection:</strong> Selected three 100% open-access freshwater studies spanning distinct taxa, spatial scales, designs, and evidence verdicts: Leprieur et al. (2008, directly row 95 of the workbook), Petruzzella et al. (2018), and Cuthbert et al. (2018).
            </li>
            <li>
              <strong className="text-slate-900">H–O–C–E extraction & traceability:</strong> Extracted verbatim full-text passages, table entries, and figure captions from PubMed Central JATS XML and PLOS printable PDFs, plus raw supplementary data files (<code className="font-mono text-xs">Dataset S1</code> for Leprieur 2008; <code className="font-mono text-xs">rsos180339supp1/2.csv</code> for Cuthbert 2018).
            </li>
            <li>
              <strong className="text-slate-900">Measurement vs. meaning decomposition:</strong> Separated operational differences (spatial grain, observational vs. manipulative control of propagule pressure, single-prey vs. multi-prey assay) from conceptual differences (diversity-driven resource competition vs. enemy-mediated predation).
            </li>
          </ol>
        </Card>

        <Card className="flex flex-col justify-between p-6">
          <div>
            <h3 className="font-serif text-xl font-semibold text-river-900">Export extracted materials</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Download the structured H–O–C–E extraction (including verbatim source quotes, DOIs, and transcribed table statistics) for independent inspection.
            </p>
            <div className="mt-5 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => triggerDownload('hoce_biotic_resistance_studies.json', JSON.stringify(dataset, null, 2), 'application/json')}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-river-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-river-900 cursor-pointer"
              >
                <FileJson className="h-4 w-4" /> Download structured JSON <Download className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => triggerDownload('hoce_biotic_resistance_matrix.csv', buildHoceCsv(), 'text/csv;charset=utf-8')}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-river-700 hover:bg-river-50 cursor-pointer"
              >
                <FileSpreadsheet className="h-4 w-4" /> Download H–O–C–E matrix (CSV) <Download className="h-4 w-4" />
              </button>
            </div>
          </div>
          <p className="mt-5 border-t border-slate-100 pt-3 text-xs text-slate-500">
            Raw archived workbooks, supplementary datasets, and Python processing scripts are also committed under <code className="font-mono">data/</code> in the repository.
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
                  <strong>{s.authors}</strong> ({s.year}). {s.title}. <em>{s.journal}</em>.
                </p>
                <div className="mt-1 flex flex-wrap gap-3 font-mono text-xs">
                  <a href={s.doiUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-river-700 hover:underline">
                    https://doi.org/{s.doi} <ExternalLink className="h-3 w-3" />
                  </a>
                  <a href={s.pmcUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-river-700 hover:underline">
                    {s.pmcid} <ExternalLink className="h-3 w-3" />
                  </a>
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
