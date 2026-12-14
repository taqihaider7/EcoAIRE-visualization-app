import { useMemo, useState } from 'react';
import { Check, Sparkles } from 'lucide-react';
import { PILLARS, studies } from '../data/studies';
import type { Pillar, StudyId } from '../types/schema';
import { Card, SectionHeader, Segmented, SourceList, StudyDot, VerdictPill } from './ui';

type PillarFilter = 'all' | Pillar;

const KEY_LABELS = new Set([
  'Invasion stage',
  'Mechanism assumed',
  'Predictor (biodiversity)',
  'Response (resistance)',
  'Response (invasibility)',
  'Trophic & abiotic factors',
  'Design',
  'Spatial grain / extent',
  'Key contextual driver',
  'Pelagic vs. sessile context',
  'Key resident traits',
  'Verdict (Hi-K Row 95)',
  'Verdict (Hi-K Row 71)',
  'Verdict (Hi-K Row 144)',
]);

export function HoceMatrix() {
  const [selected, setSelected] = useState<StudyId[]>(studies.map((s) => s.id));
  const [pillar, setPillar] = useState<PillarFilter>('all');
  const [highlight, setHighlight] = useState(true);

  const visibleStudies = useMemo(() => studies.filter((s) => selected.includes(s.id)), [selected]);
  const visiblePillars = PILLARS.filter((p) => pillar === 'all' || p.id === pillar);

  const toggle = (id: StudyId) =>
    setSelected((cur) => (cur.includes(id) ? (cur.length > 1 ? cur.filter((x) => x !== id) : cur) : [...cur, id]));

  const cols = visibleStudies.length === 1 ? 'md:grid-cols-1' : visibleStudies.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3';

  return (
    <div>
      <SectionHeader eyebrow="Tasks 2 & 3 · Four-part framework" title="H–O–C–E comparison matrix">
        Compare how the three Hi Knowledge freshwater publications formulate the <strong>Hypothesis</strong>, define its{' '}
        <strong>Operationalization</strong>, set the <strong>Context</strong>, and report <strong>Evidence</strong>. Click any source badge
        to inspect the verbatim passage.
      </SectionHeader>

      <Card className="sticky top-[62px] z-20 mb-7 flex flex-wrap items-center gap-x-5 gap-y-3 border-river-200/80 bg-white/95 px-4 py-3 backdrop-blur">
        <fieldset className="flex flex-wrap items-center gap-2">
          <legend className="sr-only">Studies to compare</legend>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Studies</span>
          {studies.map((s) => {
            const on = selected.includes(s.id);
            return (
              <button
                key={s.id}
                type="button"
                aria-pressed={on}
                onClick={() => toggle(s.id)}
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium transition cursor-pointer sm:text-sm ${
                  on ? 'border-slate-300 bg-white text-slate-800 shadow-sm' : 'border-dashed border-slate-300 bg-slate-50 text-slate-400'
                }`}
              >
                <span className="flex h-4 w-4 items-center justify-center rounded-full" style={{ background: on ? s.color : '#cbd5e1' }}>
                  {on && <Check className="h-3 w-3 text-white" strokeWidth={3} />}
                </span>
                <span>{s.shortName}</span>
                <span className="font-mono text-[10px] text-slate-400">#{s.hiKnowledge.excelRow}</span>
              </button>
            );
          })}
        </fieldset>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Pillar</span>
          <Segmented<PillarFilter>
            label="Pillar filter"
            value={pillar}
            onChange={setPillar}
            options={[{ value: 'all', label: 'All' }, ...PILLARS.map((p) => ({ value: p.id as PillarFilter, label: `${p.id} · ${p.name}` }))]}
          />
        </div>

        <label className="ml-auto inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 sm:text-sm">
          <input type="checkbox" className="h-4 w-4 accent-river-700" checked={highlight} onChange={(e) => setHighlight(e.target.checked)} />
          <Sparkles className="h-4 w-4 text-amber-500" aria-hidden /> Highlight divergences
        </label>
      </Card>

      <div className="space-y-9">
        {visiblePillars.map((p) => (
          <section key={p.id} aria-labelledby={`pillar-${p.id}`}>
            <div className="mb-3 flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-river-700 font-serif text-lg font-bold text-white shadow-sm">
                {p.id}
              </span>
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
                  <Card key={s.id} className="flex flex-col overflow-hidden">
                    <div className="h-1" style={{ background: s.color }} />
                    <div className="flex flex-1 flex-col p-5">
                      <div className="mb-3 flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-800">
                          <StudyDot color={s.color} /> {s.shortName}
                          <span className="font-mono text-[11px] font-normal text-slate-400">Row #{s.hiKnowledge.excelRow}</span>
                        </span>
                        {p.id === 'E' && <VerdictPill verdict={s.verdict} />}
                      </div>

                      <p className="font-serif text-[15.5px] font-medium leading-snug text-river-900">{entry.headline}</p>

                      <dl className="mt-4 space-y-2">
                        {entry.details.map((d) => {
                          const hot = highlight && KEY_LABELS.has(d.label);
                          return (
                            <div
                              key={d.label}
                              className={`rounded-lg px-2.5 py-2 transition ${
                                hot ? 'bg-amber-50/90 ring-1 ring-amber-200/80' : 'bg-slate-50/60'
                              }`}
                            >
                              <dt className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-500">{d.label}</dt>
                              <dd className="mt-0.5 text-[13.5px] leading-relaxed text-slate-700">{d.value}</dd>
                            </div>
                          );
                        })}
                      </dl>

                      <div className="mt-auto border-t border-slate-100 pt-3.5">
                        <p className="mb-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">Traced to publication</p>
                        <SourceList ids={entry.sourceIds} />
                      </div>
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
