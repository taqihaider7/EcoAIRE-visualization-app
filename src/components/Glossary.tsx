import { PILLARS } from '../data/studies';
import { Card } from './ui';

const VERDICT_LEGEND = [
  {
    verdict: 'Supported',
    dot: 'bg-emerald-600',
    text: 'text-emerald-800',
    definition: 'The coded test found evidence consistent with biotic resistance.',
  },
  {
    verdict: 'Undecided',
    dot: 'bg-amber-600',
    text: 'text-amber-800',
    definition: 'Results are null, mixed, or contingent on context and traits.',
  },
  {
    verdict: 'Questioned',
    dot: 'bg-rose-600',
    text: 'text-rose-800',
    definition: 'The coded test found evidence against, or no support for, biotic resistance.',
  },
];

/** Compact onboarding legend for the H–O–C–E framework and Hi Knowledge verdicts. */
export function Glossary() {
  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-serif text-lg font-semibold text-river-900">How to read this explorer</h2>
        <span className="text-xs text-slate-500">Verdicts are the Hi Knowledge workbook codings (2008–2014 studies).</span>
      </div>
      <div className="mt-4 grid gap-5 lg:grid-cols-[1.35fr_1fr]">
        <dl className="grid gap-2 sm:grid-cols-2">
          {PILLARS.map((p) => (
            <div key={p.id} className="flex gap-2.5 rounded-lg bg-slate-50 px-3 py-2">
              <dt className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-river-700 font-serif text-sm font-bold text-white" aria-hidden>
                {p.id}
              </dt>
              <dd>
                <span className="block text-xs font-semibold text-river-900">{p.name}</span>
                <span className="block text-xs leading-snug text-slate-600">{p.question}</span>
              </dd>
            </div>
          ))}
        </dl>
        <ul className="space-y-2">
          {VERDICT_LEGEND.map((v) => (
            <li key={v.verdict} className="flex items-start gap-2 text-xs leading-relaxed text-slate-600">
              <span className={`mt-1 h-2 w-2 shrink-0 rounded-full ${v.dot}`} aria-hidden />
              <span>
                <strong className={`font-semibold ${v.text}`}>{v.verdict}</strong> — {v.definition}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}
