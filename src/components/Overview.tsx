import { ArrowRight, BarChart3, BookOpen, Fish, Microscope, Waves } from 'lucide-react';
import { allSourceIds, hik, hypothesis, studies } from '../data/studies';
import type { StudyId } from '../types/schema';
import { Card, SourceList, StudyDot, VerdictPill } from './ui';

const ICONS: Record<StudyId, typeof Fish> = { leprieur2008: Fish, gu2014: Waves, sperfeld2010: Microscope };

export function Overview({ go }: { go: (tab: string, focusStudy?: StudyId) => void }) {
  const fw = hik.freshwater;
  const totalSources = allSourceIds().length;

  return (
    <div className="space-y-10">
      <section className="grid gap-6 lg:grid-cols-[1.45fr_1fr]">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-river-900 via-river-700 to-[#196473] p-6 text-white shadow-md sm:p-8">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-river-100">
            <span className="rounded-full bg-white/15 px-2.5 py-0.5 font-mono uppercase tracking-wider">Hi Knowledge · ID “BR”</span>
            <span className="rounded-full bg-white/10 px-2.5 py-0.5">All 3 studies from official Excel workbook</span>
          </div>
          <h1 className="mt-3 font-serif text-3xl font-semibold leading-tight sm:text-[2.25rem]">
            Biotic Resistance Hypothesis in Freshwater Ecosystems
          </h1>
          <blockquote className="mt-4 border-l-2 border-river-200/80 pl-4 font-serif text-lg leading-relaxed text-river-50">
            “{hypothesis.definition}”
          </blockquote>
          <p className="mt-4 text-[14.5px] leading-relaxed text-river-100/90">
            Originating with Elton (1958), biotic resistance appears simple on paper — yet empirical freshwater studies in the Hi Knowledge
            workbook split cleanly across <strong>Questioned</strong>, <strong>Supported</strong>, and <strong>Undecided</strong> verdicts.
            Explore how three workbook studies interpret, operationalise, and test this hypothesis across river basins, fish mesocosms, and
            pelagic food webs.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => go('matrix')}
              className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-river-900 shadow-sm transition hover:bg-river-50 cursor-pointer"
            >
              Compare H–O–C–E <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => go('meaning')}
              className="inline-flex items-center gap-2 rounded-lg border border-white/30 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20 cursor-pointer"
            >
              Measurement vs. meaning
            </button>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 border-t border-white/15 pt-5 sm:grid-cols-4">
            <StatPill value="3 / 3" label="Hi-K Excel rows" />
            <StatPill value="95 · 71 · 144" label="Workbook row IDs" />
            <StatPill value="3 verdicts" label="Q · S · U covered" />
            <StatPill value={String(totalSources)} label="Verbatim sources" />
          </div>
        </div>

        <Card className="flex flex-col justify-between p-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-river-500">Hi-K_Biotic_resistance.xlsx baseline</p>
            <h2 className="mt-1 font-serif text-xl font-semibold text-river-900">Why freshwater evidence is split</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              The official Hi Knowledge workbook codes <strong>{hik.all.n}</strong> empirical tests globally and <strong>{fw.n}</strong> in
              freshwater ecosystems:
            </p>
            <div className="mt-4 space-y-3">
              {(['Supported', 'Undecided', 'Questioned'] as const).map((v) => {
                const n = fw.verdict[v] ?? 0;
                const pct = Math.round((n / fw.n) * 100);
                const color = v === 'Supported' ? '#047857' : v === 'Questioned' ? '#be123c' : '#d97706';
                return (
                  <div key={v}>
                    <div className="flex justify-between text-sm">
                      <span className="font-medium text-slate-700">{v}</span>
                      <span className="font-mono text-xs text-slate-600">
                        {n} / {fw.n} ({pct}%)
                      </span>
                    </div>
                    <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: color }} />
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-4 rounded-lg bg-river-50/80 p-3.5 text-xs leading-relaxed text-river-900">
              <strong>Key pattern in the workbook:</strong> Observational freshwater studies (n = 12) are <strong>58 % Questioned</strong>,
              whereas experimental freshwater studies (n = 8) are <strong>63 % Supported</strong>. Our three focal rows explain why.
            </div>
          </div>

          <button
            type="button"
            onClick={() => go('hik')}
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-river-700 hover:underline cursor-pointer"
          >
            Inspect the 12-hypothesis network & all 20 freshwater rows <ArrowRight className="h-4 w-4" />
          </button>
        </Card>
      </section>

      <section>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-river-500">Three publications strictly from Hi Knowledge</p>
            <h2 className="mt-1 font-serif text-2xl font-semibold text-river-900">One hypothesis label, three contrasting tests & verdicts</h2>
          </div>
          <span className="font-mono text-xs text-slate-500">Source: Hi-K_Biotic_resistance.xlsx (Relevant papers)</span>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {studies.map((s) => {
            const Icon = ICONS[s.id];
            return (
              <Card key={s.id} className="group flex flex-col overflow-hidden transition hover:border-river-200 hover:shadow-md">
                <div className="h-1.5" style={{ background: s.color }} />
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-river-50 text-river-700">
                        <Icon className="h-5 w-5" aria-hidden />
                      </span>
                      <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-700">
                        Row #{s.hiKnowledge.excelRow}
                      </span>
                    </div>
                    <VerdictPill verdict={s.verdict} />
                  </div>

                  <h3 className="mt-3 font-serif text-xl font-semibold text-river-900">{s.shortName}</h3>
                  <p className="text-xs text-slate-500">{s.journal}</p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-700">{s.oneLiner}</p>

                  <dl className="mt-4 space-y-1.5 rounded-lg bg-slate-50/80 p-3 text-[12.5px]">
                    <Row k="Taxon" v={s.taxon} />
                    <Row k="Scale" v={s.scale} />
                    <Row k="Hi-K O" v={`${s.hiKnowledge.biodiversityMeasure} → ${s.hiKnowledge.susceptibilityMeasure}`} />
                    <Row k="Meaning" v={`${s.meaningFamily} · ${s.meaningLabel}`} />
                  </dl>

                  <div className="mt-auto pt-4">
                    <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Trace primary evidence</p>
                    <SourceList ids={s.hoce.E.sourceIds.slice(0, 2)} />
                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                      <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                        <StudyDot color={s.color} size={8} /> {s.hiKnowledge.workbookVerdict} in Hi-K
                      </span>
                      <button
                        type="button"
                        onClick={() => go('evidence', s.id)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-river-700 hover:underline cursor-pointer"
                      >
                        <BarChart3 className="h-3.5 w-3.5" /> View charts
                      </button>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      <Card className="grid gap-6 p-6 md:grid-cols-4">
        <div className="md:col-span-1">
          <BookOpen className="h-6 w-6 text-river-500" aria-hidden />
          <h3 className="mt-2 font-serif text-lg font-semibold text-river-900">How to explore</h3>
        </div>
        <ol className="grid gap-4 text-sm text-slate-600 sm:grid-cols-3 md:col-span-3">
          <li>
            <strong className="block text-slate-800">1 · Compare H–O–C–E</strong>
            Line up hypothesis claims, operational variables, freshwater contexts, and verdicts side by side.
          </li>
          <li>
            <strong className="block text-slate-800">2 · Trace every claim</strong>
            Click any <span className="rounded border border-river-200 px-1 font-mono text-[11px] text-river-700">source badge</span> to read verbatim quotes and step through every passage.
          </li>
          <li>
            <strong className="block text-slate-800">3 · Separate measurement from meaning</strong>
            See how scale and metrics shift verdicts — and where the hypothesis itself changes meaning.
          </li>
        </ol>
      </Card>
    </div>
  );
}

function StatPill({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <p className="font-mono text-base font-semibold text-white">{value}</p>
      <p className="text-[11px] text-river-100/80">{label}</p>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="grid grid-cols-[62px_1fr] gap-2">
      <dt className="font-medium text-slate-400">{k}</dt>
      <dd className="text-slate-700">{v}</dd>
    </div>
  );
}
