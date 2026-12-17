import { ArrowRight, BarChart3, Network } from 'lucide-react';
import {
  allSourceIds,
  heroImage,
  heroImageWebp,
  hik,
  hypothesis,
  studies,
  studyImages,
  studyImagesWebp,
} from '../data/studies';
import type { Tab } from '../lib/router';
import type { StudyId } from '../types/schema';
import { Glossary } from './Glossary';
import { Card, SourceList, VerdictPill } from './ui';

export function Overview({ go }: { go: (tab: Tab, focusStudy?: StudyId) => void }) {
  const fw = hik.freshwater;
  const totalSources = allSourceIds().length;
  const verdicts = new Set(studies.map((s) => s.verdict));

  return (
    <div className="space-y-8">
      {/* Visual Hero */}
      <section className="overflow-hidden rounded-2xl border border-river-200/80 bg-white shadow-sm">
        <div className="grid lg:grid-cols-[1.15fr_1fr]">
          <div className="flex flex-col justify-between bg-gradient-to-br from-river-900 via-river-700 to-[#165e6d] p-6 text-white sm:p-8">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-0.5 font-mono text-[11px] font-medium text-river-50">
                Hi Knowledge · Biotic Resistance (BR)
              </span>
              <h1 className="mt-3 font-serif text-3xl font-semibold leading-tight sm:text-[2.2rem]">
                Biotic Resistance across Freshwater Scales
              </h1>
              <blockquote className="mt-3 border-l-2 border-river-200/80 pl-3.5 font-serif text-base leading-relaxed text-river-50/95 sm:text-[17px]">
                “{hypothesis.definition}”
              </blockquote>
            </div>

            <div className="mt-6 space-y-5">
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => go('matrix')}
                  className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-river-900 shadow-sm transition hover:bg-river-50 cursor-pointer"
                >
                  Compare H–O–C–E <ArrowRight className="h-4 w-4" aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={() => go('meaning')}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/30 bg-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/20 cursor-pointer"
                >
                  Measurement vs. Meaning
                </button>
              </div>

              <div className="grid grid-cols-3 gap-3 border-t border-white/15 pt-4">
                <div>
                  <p className="font-mono text-base font-bold text-white">{studies.length}</p>
                  <p className="text-[11px] text-river-100/90">Freshwater studies</p>
                </div>
                <div>
                  <p className="font-mono text-base font-bold text-white">{verdicts.size}</p>
                  <p className="text-[11px] text-river-100/90">Distinct verdicts</p>
                </div>
                <div>
                  <p className="font-mono text-base font-bold text-white">{totalSources}</p>
                  <p className="text-[11px] text-river-100/90">Traced passages</p>
                </div>
              </div>
            </div>
          </div>

          <div className="relative flex min-h-[260px] flex-col justify-end overflow-hidden bg-river-50">
            <picture className="absolute inset-0 block h-full w-full">
              <source srcSet={heroImageWebp} type="image/webp" />
              <img
                src={heroImage}
                alt="Freshwater watershed illustration from headwaters to river basin"
                width={1200}
                height={675}
                decoding="async"
                className="h-full w-full object-cover"
              />
            </picture>
            <div className="relative m-4 rounded-xl border border-white/60 bg-white/90 p-4 shadow-md backdrop-blur">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-river-700">
                  Hi-K Freshwater Baseline (n = {fw.n})
                </p>
                <button
                  type="button"
                  onClick={() => go('hik')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-river-700 hover:underline cursor-pointer"
                >
                  <Network className="h-3.5 w-3.5" aria-hidden /> Network
                </button>
              </div>
              <div className="mt-2.5 flex h-3 overflow-hidden rounded-full bg-slate-200" role="img" aria-label={`Verdict split: ${fw.verdict.Supported} supported, ${fw.verdict.Undecided} undecided, ${fw.verdict.Questioned} questioned`}>
                <div style={{ width: `${((fw.verdict.Supported ?? 0) / fw.n) * 100}%` }} className="bg-emerald-600" title="Supported" />
                <div style={{ width: `${((fw.verdict.Undecided ?? 0) / fw.n) * 100}%` }} className="bg-amber-500" title="Undecided" />
                <div style={{ width: `${((fw.verdict.Questioned ?? 0) / fw.n) * 100}%` }} className="bg-rose-600" title="Questioned" />
              </div>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-slate-700">
                <span className="text-emerald-800">Supported {fw.verdict.Supported}</span>
                <span className="text-amber-800">Undecided {fw.verdict.Undecided}</span>
                <span className="text-rose-800">Questioned {fw.verdict.Questioned}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Glossary />

      {/* Visual Study Cards */}
      <section>
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-serif text-2xl font-semibold text-river-900">Three Freshwater Studies</h2>
          <span className="font-mono text-xs text-slate-600">Click any badge to trace verbatim text</span>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {studies.map((s) => (
            <Card
              key={s.id}
              className="group flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:border-river-200 hover:shadow-md motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              <div className="relative aspect-[16/9] overflow-hidden bg-river-50">
                <picture className="block h-full w-full">
                  <source srcSet={studyImagesWebp[s.id]} type="image/webp" />
                  <img
                    src={studyImages[s.id]}
                    alt={`${s.shortName} freshwater study system illustration`}
                    width={1200}
                    height={675}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  />
                </picture>
                <div className="absolute right-3 top-3">
                  <VerdictPill verdict={s.verdict} />
                </div>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <h3 className="font-serif text-xl font-semibold text-river-900">{s.shortName}</h3>
                <p className="text-xs text-slate-500">{s.journal.split('(')[0].trim()}</p>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-700">{s.oneLiner}</p>

                <div className="mt-3.5 flex flex-wrap gap-1.5 text-[11px] font-medium text-slate-600">
                  <span className="rounded-md bg-slate-100 px-2 py-0.5">{s.taxon.split('(')[0].trim()}</span>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5">{s.scale}</span>
                </div>

                <div className="mt-auto flex items-center justify-between gap-2 border-t border-slate-100 pt-3.5">
                  <SourceList ids={s.hoce.E.sourceIds.slice(0, 2)} />
                  <button
                    type="button"
                    onClick={() => go('evidence', s.id)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-md bg-river-50 px-2.5 py-1 text-xs font-semibold text-river-700 transition hover:bg-river-100 cursor-pointer"
                  >
                    <BarChart3 className="h-3.5 w-3.5" aria-hidden /> Charts
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
