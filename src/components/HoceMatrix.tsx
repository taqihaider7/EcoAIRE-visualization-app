import { useMemo, useState } from 'react';
import { Check, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import { PILLARS, studies } from '../data/studies';
import type { Pillar, StudyId } from '../types/schema';
import { Card, SectionHeader, Segmented, SourceList, StudyDot, VerdictPill } from './ui';

type PillarFilter = 'all' | Pillar;

const STUDY_THUMB: Record<StudyId, string> = {
  leprieur2008: './images/study-leprieur.jpg',
  gu2014: './images/study-gu.jpg',
  sperfeld2010: './images/study-sperfeld.jpg',
};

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
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const visibleStudies = useMemo(() => studies.filter((s) => selected.includes(s.id)), [selected]);
  const visiblePillars = PILLARS.filter((p) => pillar === 'all' || p.id === pillar);

  const toggleStudy = (id: StudyId) =>
    setSelected((cur) => (cur.includes(id) ? (cur.length > 1 ? cur.filter((x) => x !== id) : cur) : [...cur, id]));

  const toggleCard = (key: string) => setExpanded((cur) => ({ ...cur, [key]: !cur[key] }));

  const cols = visibleStudies.length === 1 ? 'md:grid-cols-1' : visibleStudies.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3';

  return (
    <div>
      <SectionHeader eyebrow="H–O–C–E Framework" title="Side-by-side comparison">
        Filter studies or pillars; click any source badge to inspect the verbatim passage.
      </SectionHeader>

      <Card className="sticky top-[62px] z-20 mb-6 flex flex-wrap items-center gap-x-5 gap-y-2.5 border-river-200/80 bg-white/95 px-4 py-2.5 backdrop-blur">
        <fieldset className="flex flex-wrap items-center gap-1.5">
          <legend className="sr-only">Studies</legend>
          {studies.map((s) => {
            const on = selected.includes(s.id);
            return (
              <button
                key={s.id}
                type="button"
                aria-pressed={on}
                onClick={() => toggleStudy(s.id)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                  on ? 'border-slate-300 bg-white text-slate-800 shadow-sm' : 'border-dashed border-slate-300 bg-slate-50 text-slate-400'
                }`}
              >
                <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full" style={{ background: on ? s.color : '#cbd5e1' }}>
                  {on && <Check className="h-2.5 w-2.5 text-white" strokeWidth={3} />}
                </span>
                <span>{s.shortName}</span>
                <span className="font-mono text-[10px] text-slate-400">#{s.hiKnowledge.excelRow}</span>
              </button>
            );
          })}
        </fieldset>

        <Segmented<PillarFilter>
          label="Pillar filter"
          value={pillar}
          onChange={setPillar}
          options={[{ value: 'all', label: 'All' }, ...PILLARS.map((p) => ({ value: p.id as PillarFilter, label: `${p.id} · ${p.name}` }))]}
        />

        <label className="ml-auto inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-slate-700">
          <input type="checkbox" className="h-3.5 w-3.5 accent-river-700" checked={highlight} onChange={(e) => setHighlight(e.target.checked)} />
          <Sparkles className="h-3.5 w-3.5 text-amber-500" aria-hidden /> Divergences
        </label>
      </Card>

      <div className="space-y-8">
        {visiblePillars.map((p) => (
          <section key={p.id} aria-labelledby={`pillar-${p.id}`}>
            <div className="mb-3 flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-river-700 font-serif text-base font-bold text-white shadow-sm">
                {p.id}
              </span>
              <div>
                <h3 id={`pillar-${p.id}`} className="font-serif text-xl font-semibold text-river-900">
                  {p.name}
                </h3>
                <p className="text-xs text-slate-500">{p.question}</p>
              </div>
            </div>

            <div className={`grid gap-4 ${cols}`}>
              {visibleStudies.map((s) => {
                const entry = s.hoce[p.id];
                const key = `${p.id}-${s.id}`;
                const isOpen = !!expanded[key];
                const shownDetails = isOpen ? entry.details : entry.details.slice(0, 2);
                const hiddenCount = entry.details.length - shownDetails.length;
                return (
                  <Card key={s.id} className="flex flex-col overflow-hidden">
                    <div className="h-1" style={{ background: s.color }} />
                    <div className="flex flex-1 flex-col p-4">
                      <div className="mb-2.5 flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-800">
                          <img src={STUDY_THUMB[s.id]} alt="" className="h-6 w-9 rounded object-cover ring-1 ring-slate-200" />
                          <StudyDot color={s.color} size={8} />
                          {s.shortName}
                        </span>
                        {p.id === 'E' && <VerdictPill verdict={s.verdict} />}
                      </div>

                      <p className="font-serif text-[15px] font-medium leading-snug text-river-900">{entry.headline}</p>

                      <dl className="mt-3 space-y-1.5">
                        {shownDetails.map((d) => {
                          const hot = highlight && KEY_LABELS.has(d.label);
                          return (
                            <div
                              key={d.label}
                              className={`rounded-lg px-2.5 py-1.5 transition ${
                                hot ? 'bg-amber-50/90 ring-1 ring-amber-200/80' : 'bg-slate-50/70'
                              }`}
                            >
                              <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">{d.label}</dt>
                              <dd className="text-[13px] leading-snug text-slate-700">{d.value}</dd>
                            </div>
                          );
                        })}
                      </dl>

                      {entry.details.length > 2 && (
                        <button
                          type="button"
                          onClick={() => toggleCard(key)}
                          className="mt-2 inline-flex items-center gap-1 self-start text-xs font-medium text-river-700 hover:underline cursor-pointer"
                        >
                          {isOpen ? (
                            <>
                              Show less <ChevronUp className="h-3.5 w-3.5" />
                            </>
                          ) : (
                            <>
                              +{hiddenCount} more details <ChevronDown className="h-3.5 w-3.5" />
                            </>
                          )}
                        </button>
                      )}

                      <div className="mt-auto border-t border-slate-100 pt-3">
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
