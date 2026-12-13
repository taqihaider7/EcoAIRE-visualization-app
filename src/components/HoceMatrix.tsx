import { useMemo, useState } from 'react';
import { Check, Sparkles } from 'lucide-react';
import { PILLARS, studies } from '../data/studies';
import type { Pillar, StudyId } from '../types/schema';
import { Card, SectionHeader, Segmented, SourceList, StudyDot, VerdictPill } from './ui';

type PillarFilter = 'all' | Pillar;

/** Detail labels that we consider "divergence hotspots" when highlighting differences. */
const KEY_LABELS = new Set([
  'Mechanism assumed',
  'Predictor (biodiversity)',
  'Resident community',
  'Response (resistance)',
  'Design',
  'Role of diversity',
  'Predicted signature',
  'Spatial grain / extent',
  'Setting',
  'Environmental setting',
  'Critical condition',
  'Key contextual factor',
  'Verdict',
]);

export function HoceMatrix() {
  const [selected, setSelected] = useState<StudyId[]>(studies.map((s) => s.id));
  const [pillar, setPillar] = useState<PillarFilter>('all');
  const [highlight, setHighlight] = useState(false);

  const visibleStudies = useMemo(() => studies.filter((s) => selected.includes(s.id)), [selected]);
  const visiblePillars = PILLARS.filter((p) => pillar === 'all' || p.id === pillar);

  const toggle = (id: StudyId) =>
    setSelected((cur) => (cur.includes(id) ? (cur.length > 1 ? cur.filter((x) => x !== id) : cur) : [...cur, id]));

  const cols = visibleStudies.length === 1 ? 'md:grid-cols-1' : visibleStudies.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3';

  return (
    <div>
      <SectionHeader eyebrow="Task 2 & 3 · Four-part framework" title="H–O–C–E comparison matrix">
        Each row is one pillar of the framework; each column is one study. Click any badge to read the exact passage, table or figure it is based on.
      </SectionHeader>

      <Card className="sticky top-[64px] z-20 mb-6 flex flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3">
        <fieldset className="flex flex-wrap items-center gap-2">
          <legend className="sr-only">Studies to compare</legend>
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Studies</span>
          {studies.map((s) => {
            const on = selected.includes(s.id);
            return (
              <button
                key={s.id}
                type="button"
                aria-pressed={on}
                onClick={() => toggle(s.id)}
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-sm font-medium transition cursor-pointer ${
                  on ? 'border-slate-300 bg-white text-slate-800 shadow-sm' : 'border-dashed border-slate-300 bg-slate-50 text-slate-400'
                }`}
              >
                <span className="flex h-4 w-4 items-center justify-center rounded-full" style={{ background: on ? s.color : '#cbd5e1' }}>
                  {on && <Check className="h-3 w-3 text-white" strokeWidth={3} />}
                </span>
                {s.shortName}
              </button>
            );
          })}
        </fieldset>
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Pillar</span>
          <Segmented<PillarFilter>
            label="Pillar filter"
            value={pillar}
            onChange={setPillar}
            options={[{ value: 'all', label: 'All' }, ...PILLARS.map((p) => ({ value: p.id as PillarFilter, label: `${p.id} · ${p.name}` }))]}
          />
        </div>
        <label className="ml-auto inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-700">
          <input type="checkbox" className="h-4 w-4 accent-river-700" checked={highlight} onChange={(e) => setHighlight(e.target.checked)} />
          <Sparkles className="h-4 w-4 text-amber-500" aria-hidden /> Highlight key divergences
        </label>
      </Card>

      <div className="space-y-8">
        {visiblePillars.map((p) => (
          <section key={p.id} aria-labelledby={`pillar-${p.id}`}>
            <div className="mb-3 flex items-baseline gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-river-700 font-serif text-lg font-bold text-white">{p.id}</span>
              <div>
                <h3 id={`pillar-${p.id}`} className="font-serif text-xl font-semibold text-river-900">
                  {p.name}
                </h3>
                <p className="text-sm text-slate-500">{p.question}</p>
              </div>
            </div>
            <div className={`grid gap-4 ${cols}`}>
              {visibleStudies.map((s) => {
                const entry = s.hoce[p.id];
                return (
                  <Card key={s.id} className="flex flex-col p-5">
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-800">
                        <StudyDot color={s.color} /> {s.shortName}
                      </span>
                      {p.id === 'E' && <VerdictPill verdict={s.verdict} />}
                    </div>
                    <p className="font-serif text-[15.5px] leading-snug text-river-900">{entry.headline}</p>
                    <dl className="mt-4 space-y-2.5">
                      {entry.details.map((d) => {
                        const hot = highlight && KEY_LABELS.has(d.label);
                        return (
                          <div key={d.label} className={`rounded-md px-2 py-1.5 transition ${hot ? 'bg-amber-50 ring-1 ring-amber-200' : ''}`}>
                            <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">{d.label}</dt>
                            <dd className="text-sm leading-relaxed text-slate-700">{d.value}</dd>
                          </div>
                        );
                      })}
                    </dl>
                    <div className="mt-auto border-t border-slate-100 pt-3">
                      <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Traced to</p>
                      <SourceList ids={entry.sourceIds} />
                    </div>
                  </Card>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
