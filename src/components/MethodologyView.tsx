import { Download, ExternalLink, FileJson, FileSpreadsheet, FileText } from 'lucide-react';
import { dataset, hypothesis, PILLARS, studies } from '../data/studies';
import { buildBibtex, buildRis } from '../lib/cite';
import { buildHoceCsv, downloadFile } from '../lib/export';
import { Card, SectionHeader, StudyDot } from './ui';

const REPO_URL = 'https://github.com/taqihaider7/EcoAIRE-visualization-app';

export function MethodologyView() {
  return (
    <div className="space-y-6">
      <SectionHeader eyebrow="Reproducibility" title="Methodology, exports & references">
        Extracted from three Hi Knowledge freshwater publications and checked by automated data-integrity tests.
      </SectionHeader>

      <div className="grid gap-5 lg:grid-cols-[1.45fr_1fr]">
        <Card className="p-6 text-sm leading-relaxed text-slate-700">
          <h3 className="font-serif text-lg font-semibold text-river-900">Protocol</h3>
          <ol className="mt-3 list-decimal space-y-2.5 pl-5">
            <li>
              <strong className="text-slate-900">Corpus:</strong> Parsed <code className="font-mono text-xs">Biology_v1.json</code> and{' '}
              <code className="font-mono text-xs">Hi-K_Biotic_resistance.xlsx</code> (170 coded tests across ecosystems; 20 match
              “freshwater” — 15 strictly freshwater plus 5 mixed-habitat tests) via Python.
            </li>
            <li>
              <strong className="text-slate-900">Selection:</strong> Three pure freshwater studies from the Hi Knowledge workbook covering
              all three verdicts — Leprieur (2008), Gu (2014), and Sperfeld (2010).
            </li>
            <li>
              <strong className="text-slate-900">Traceability:</strong> Coded H–O–C–E claims with verbatim quotes, table/figure references,
              and DOIs in <code className="font-mono text-xs">hoce_studies.json</code> (curated extraction; checked by Vitest for row IDs,
              source links, and key published statistics).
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
                onClick={() => downloadFile('limnolens_hoce_studies.json', JSON.stringify(dataset, null, 2) + '\n', 'application/json')}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-river-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-river-900 cursor-pointer"
              >
                <FileJson className="h-4 w-4" aria-hidden /> Download JSON <Download className="h-4 w-4" aria-hidden />
              </button>
              <button
                type="button"
                onClick={() =>
                  downloadFile(
                    'limnolens_hoce_matrix.csv',
                    '\uFEFF' + buildHoceCsv(studies, PILLARS),
                    'text/csv;charset=utf-8',
                  )
                }
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-river-700 transition hover:bg-river-50 cursor-pointer"
              >
                <FileSpreadsheet className="h-4 w-4" aria-hidden /> Download CSV <Download className="h-4 w-4" aria-hidden />
              </button>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => downloadFile('limnolens_references.bib', buildBibtex(studies), 'application/x-bibtex;charset=utf-8')}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-river-700 transition hover:bg-river-50 cursor-pointer"
                >
                  <FileText className="h-3.5 w-3.5" aria-hidden /> BibTeX <Download className="h-3.5 w-3.5" aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={() => downloadFile('limnolens_references.ris', buildRis(studies), 'application/x-research-info-systems;charset=utf-8')}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-river-700 transition hover:bg-river-50 cursor-pointer"
                >
                  <FileText className="h-3.5 w-3.5" aria-hidden /> RIS <Download className="h-3.5 w-3.5" aria-hidden />
                </button>
              </div>
            </div>
          </div>
          <p className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-600">
            Raw Hi Knowledge files and scripts live under{' '}
            <a href={`${REPO_URL}/tree/main/data`} target="_blank" rel="noreferrer" className="font-mono text-river-700 underline hover:text-river-900">
              data/
            </a>
            ; full methodology in{' '}
            <a href={`${REPO_URL}/blob/main/docs/methodology.md`} target="_blank" rel="noreferrer" className="font-mono text-river-700 underline hover:text-river-900">
              docs/methodology.md
            </a>
            .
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
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] text-slate-700">{s.verdict}</span>
                </p>
                <div className="mt-1 flex flex-wrap gap-3 font-mono text-xs">
                  <a href={s.doiUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-river-700 hover:underline">
                    https://doi.org/{s.doi} <ExternalLink className="h-3 w-3" aria-hidden />
                  </a>
                  {s.fullTextUrl && (
                    <a href={s.fullTextUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-river-700 hover:underline">
                      {s.fullTextLabel} <ExternalLink className="h-3 w-3" aria-hidden />
                    </a>
                  )}
                </div>
              </div>
            </li>
          ))}
          <li className="border-t border-slate-100 pt-3 text-xs text-slate-600">
            Elton CS (1958) <em>The Ecology of Invasions by Animals and Plants</em> · Jeschke JM &amp; Heger T (2018){' '}
            <a href={hypothesis.hiKnowledgeUrl} target="_blank" rel="noreferrer" className="font-mono text-river-700 hover:underline">
              hi-knowledge.org/invasion-biology
            </a>
          </li>
        </ul>
        <p className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-600">
          Hero and study-card images are illustrative artwork, not field photographs.
        </p>
      </Card>
    </div>
  );
}
