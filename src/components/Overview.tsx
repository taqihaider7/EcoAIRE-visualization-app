import { ArrowRight, Fish, Leaf, Bug, BookOpen } from 'lucide-react';
import { hik, hypothesis, studies } from '../data/studies';
import type { StudyId } from '../types/schema';
import { Card, SourceList, StudyDot, VerdictPill } from './ui';

const ICONS: Record<StudyId, typeof Fish> = { leprieur2008: Fish, petruzzella2018: Leaf, cuthbert2018: Bug };

export function Overview({ go }: { go: (tab: string) => void }) {
  const fw = hik.freshwater;
  return (
    <div className="space-y-10">
      <section className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
        <Card className="p-6 sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-river-500">The hypothesis · Hi Knowledge ID “BR”</p>
          <h2 className="mt-2 font-serif text-3xl font-semibold leading-tight text-river-900 sm:text-[2.1rem]">Biotic resistance</h2>
          <blockquote className="mt-4 border-l-4 border-river-500 pl-4 font-serif text-lg leading-relaxed text-slate-800">{hypothesis.definition}</blockquote>
          <p className="mt-4 text-[15px] leading-relaxed text-slate-600">
            Going back to Elton (1958), the idea is that diverse native communities leave fewer opportunities for newcomers. But
            “biodiversity” and “resistance” can be operationalised in many ways — species counts or functional groups, competitors or predators,
            numbers of established species or the growth of a single invader. This app follows that one idea through{' '}
            <strong className="text-slate-800">three freshwater studies</strong> and asks where the differences between them come from.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" onClick={() => go('matrix')} className="inline-flex items-center gap-2 rounded-lg bg-river-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-river-900 cursor-pointer">
              Compare H–O–C–E <ArrowRight className="h-4 w-4" />
            </button>
            <button type="button" onClick={() => go('meaning')} className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-river-700 hover:bg-river-50 cursor-pointer">
              Measurement vs. meaning
            </button>
          </div>
        </Card>

        <Card className="p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-river-500">Expert-annotated evidence (Hi Knowledge)</p>
          <p className="mt-2 text-sm text-slate-600">
            The Hi Knowledge workbook codes <strong>{hik.all.n}</strong> empirical tests of the hypothesis; <strong>{fw.n}</strong> are in freshwater.
          </p>
          <div className="mt-4 space-y-3">
            {(['Supported', 'Undecided', 'Questioned'] as const).map((v) => {
              const n = fw.verdict[v] ?? 0;
              const color = v === 'Supported' ? '#047857' : v === 'Questioned' ? '#be123c' : '#64748b';
              return (
                <div key={v}>
                  <div className="flex justify-between text-sm">
                    <span className="font-medium text-slate-700">{v}</span>
                    <span className="font-mono text-slate-600">
                      {n} / {fw.n}
                    </span>
                  </div>
                  <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full" style={{ width: `${(n / fw.n) * 100}%`, background: color }} />
                  </div>
                </div>
              );
            })}
          </div>
          <p className="mt-4 text-sm leading-relaxed text-slate-600">
            Freshwater evidence is evenly split. A pattern worth explaining: in the workbook, experimental freshwater tests are mostly{' '}
            <em>supported</em>, observational ones mostly <em>questioned</em>.
          </p>
          <button type="button" onClick={() => go('hik')} className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-river-700 hover:underline cursor-pointer">
            Explore the network & workbook <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </Card>
      </section>

      <section>
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-river-500">Three publications</p>
            <h3 className="mt-1 font-serif text-2xl font-semibold text-river-900">One label, three tests, three verdicts</h3>
          </div>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {studies.map((s) => {
            const Icon = ICONS[s.id];
            return (
              <Card key={s.id} className="flex flex-col overflow-hidden">
                <div className="h-1.5" style={{ background: s.color }} />
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-river-50 text-river-700">
                      <Icon className="h-5 w-5" aria-hidden />
                    </span>
                    <VerdictPill verdict={s.verdict} />
                  </div>
                  <h4 className="mt-3 font-serif text-lg font-semibold text-river-900">{s.shortName}</h4>
                  <p className="text-xs text-slate-500">{s.journal}</p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-700">{s.oneLiner}</p>
                  <dl className="mt-4 space-y-1.5 text-[13px]">
                    <Row k="System" v={s.system} />
                    <Row k="Taxon" v={s.taxon} />
                    <Row k="Scale" v={s.scale} />
                    <Row k="Meaning" v={`${s.meaningFamily} · ${s.meaningLabel}`} />
                  </dl>
                  <div className="mt-auto pt-4">
                    <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Key evidence</p>
                    <SourceList ids={s.hoce.E.sourceIds.slice(0, 2)} />
                    <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-500">
                      <StudyDot color={s.color} size={8} />
                      {s.hiKnowledge.inWorkbook ? `In Hi-K workbook, row ${s.hiKnowledge.excelRow}` : 'Post-workbook study, coded with Hi-K categories'}
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      <section>
        <Card className="grid gap-6 p-6 md:grid-cols-4">
          <div className="md:col-span-1">
            <BookOpen className="h-6 w-6 text-river-500" aria-hidden />
            <h3 className="mt-2 font-serif text-lg font-semibold text-river-900">How to read this app</h3>
          </div>
          <ol className="grid gap-4 text-sm text-slate-600 sm:grid-cols-2 md:col-span-3 md:grid-cols-3">
            <li>
              <strong className="block text-slate-800">1 · Compare</strong>
              The H–O–C–E matrix lines up claim, measures, context and evidence side by side.
            </li>
            <li>
              <strong className="block text-slate-800">2 · Trace</strong>
              Every <span className="rounded border border-river-200 px-1 font-mono text-[11px] text-river-700">badge</span> opens the verbatim passage, figure or table, with a link to the full text.
            </li>
            <li>
              <strong className="block text-slate-800">3 · Explain</strong>
              “Measurement vs. meaning” separates differences in how resistance is measured from differences in what it means.
            </li>
          </ol>
        </Card>
      </section>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="grid grid-cols-[64px_1fr] gap-2">
      <dt className="text-slate-400">{k}</dt>
      <dd className="text-slate-700">{v}</dd>
    </div>
  );
}
