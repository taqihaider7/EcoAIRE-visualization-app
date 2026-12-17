import { useState, type KeyboardEvent } from 'react';
import { ArrowRight, Equal, GitFork, Layers, Ruler } from 'lucide-react';
import { contrasts, dimensions, studies, studyById } from '../data/studies';
import type { Contrast, StudyId } from '../types/schema';
import { Card, SectionHeader, Segmented, SourceList, StudyDot } from './ui';

const KIND_STYLE = {
  measurement: { label: 'Measurement & scale', cls: 'bg-sky-50 text-sky-800 border-sky-200', icon: Ruler },
  meaning: { label: 'Genuine meaning shift', cls: 'bg-violet-50 text-violet-800 border-violet-200', icon: GitFork },
  both: { label: 'Measurement + meaning', cls: 'bg-teal-50 text-teal-800 border-teal-200', icon: Layers },
} as const;

const SHORT_KIND: Record<keyof typeof KIND_STYLE, string> = {
  measurement: 'Measurement',
  meaning: 'Meaning',
  both: 'Both',
};

const CONCEPT_COLUMNS: { id: StudyId; x: number; family: string; sub: string; meta: string }[] = [
  { id: 'leprieur2008', x: 150, family: 'A · Pre-establishment richness', sub: 'native count blocks new spp.', meta: 'Global basins · Fishes' },
  { id: 'gu2014', x: 430, family: 'B · Post-establishment biomass', sub: 'richness curbs invader growth', meta: 'Rivers & tanks · Fishes' },
  { id: 'sperfeld2010', x: 710, family: 'C · Multi-trophic & traits', sub: 'herbivory + traits > richness', meta: 'Lab microcosms · Algae' },
];

function ConceptMap({ active, onSelect }: { active: string; onSelect: (id: string) => void }) {
  const cols = CONCEPT_COLUMNS.map((c) => {
    const s = studyById(c.id);
    return {
      ...c,
      study: s.shortName,
      verdict: s.verdict,
      color: s.color,
    };
  });

  const bridges = [
    { id: 'lep-vs-gu', x1: 248, x2: 332, label: 'Scale, metric', label2: '& stage shift', color: '#0f766e', dashed: true },
    { id: 'gu-vs-spe', x1: 528, x2: 612, label: 'Meaning shift:', label2: 'richness vs. traits', color: '#6d28d9', dashed: false },
  ];

  const withinActive = active === 'spe-within';
  const selectOnKey = (e: KeyboardEvent<SVGGElement>, id: string) => {
    if (e.key === 'Enter' || e.key === ' ') {
      if (e.key === ' ') e.preventDefault();
      onSelect(id);
    }
  };

  return (
    <div className="overflow-x-auto">
      <svg
        viewBox="0 0 860 390"
        role="group"
        aria-labelledby="concept-map-title concept-map-desc"
        className="h-auto w-full min-w-[720px]"
      >
        <title id="concept-map-title">Conceptual genealogy of Biotic Resistance across three freshwater studies</title>
        <desc id="concept-map-desc">
          Interactive diagram linking Leprieur 2008, Gu 2014 and Sperfeld 2010. Select a bridge or the within-study contrast to
          inspect it; the same contrasts are also available as buttons below the diagram.
        </desc>
        <rect x={295} y={12} width={270} height={46} rx={12} fill="#0f4c5c" />
        <text x={430} y={33} textAnchor="middle" fontSize={14} fontWeight={700} fill="#ffffff">
          Biotic Resistance (BR)
        </text>
        <text x={430} y={49} textAnchor="middle" fontSize={11} fill="#d6eaed">
          Elton (1958) · Hi Knowledge
        </text>

        {cols.map((c) => (
          <g key={c.id}>
            <path d={`M430,58 C430,86 ${c.x},82 ${c.x},108`} fill="none" stroke="#cbd5e1" strokeWidth={1.7} />
            <rect x={c.x - 115} y={108} width={230} height={48} rx={10} fill="#f8fafc" stroke="#94a3b8" strokeWidth={1.2} />
            <text x={c.x} y={128} textAnchor="middle" fontSize={12} fontWeight={700} fill="#0a2f39">
              {c.family}
            </text>
            <text x={c.x} y={145} textAnchor="middle" fontSize={10.5} fill="#64748b">
              {c.sub}
            </text>

            <line x1={c.x} y1={156} x2={c.x} y2={206} stroke="#cbd5e1" strokeWidth={1.7} />

            <rect x={c.x - 96} y={206} width={192} height={74} rx={12} fill="#ffffff" stroke={c.color} strokeWidth={2.2} />
            <text x={c.x} y={228} textAnchor="middle" fontSize={13} fontWeight={700} fill="#0a2f39">
              {c.study}
            </text>
            <text x={c.x} y={245} textAnchor="middle" fontSize={10.5} fill="#64748b">
              {c.meta}
            </text>
            <rect x={c.x - 44} y={254} width={88} height={19} rx={9.5} fill={c.color} fillOpacity={0.12} />
            <text x={c.x} y={267} textAnchor="middle" fontSize={10.5} fontWeight={700} fill={c.color}>
              {c.verdict}
            </text>
          </g>
        ))}

        {bridges.map((b) => {
          const on = active === b.id;
          const mid = (b.x1 + b.x2) / 2;
          return (
            <g
              key={b.id}
              className="svg-control"
              role="button"
              tabIndex={0}
              aria-label={`Select contrast: ${b.label} ${b.label2}`}
              aria-pressed={on}
              onClick={() => onSelect(b.id)}
              onKeyDown={(e) => selectOnKey(e, b.id)}
            >
              <line x1={b.x1} y1={243} x2={b.x2} y2={243} stroke={b.color} strokeWidth={on ? 3 : 1.8} strokeDasharray={b.dashed ? '5 4' : undefined} opacity={on ? 1 : 0.65} />
              <line x1={mid} y1={243} x2={mid} y2={298} stroke={b.color} strokeWidth={1.3} strokeDasharray="3 3" opacity={0.7} />
              <rect x={mid - 64} y={298} width={128} height={38} rx={10} fill={on ? b.color : '#ffffff'} stroke={b.color} strokeWidth={on ? 2 : 1.3} />
              <text x={mid} y={314} textAnchor="middle" fontSize={10.5} fontWeight={700} fill={on ? '#ffffff' : b.color}>
                {b.label}
              </text>
              <text x={mid} y={328} textAnchor="middle" fontSize={10} fill={on ? '#e2f3f0' : b.color}>
                {b.label2}
              </text>
            </g>
          );
        })}

        <g
          className="svg-control"
          role="button"
          tabIndex={0}
          aria-label="Select within-study contrast in Sperfeld 2010"
          aria-pressed={withinActive}
          onClick={() => onSelect('spe-within')}
          onKeyDown={(e) => selectOnKey(e, 'spe-within')}
        >
          <line x1={744} y1={280} x2={744} y2={312} stroke="#b45309" strokeWidth={1.5} strokeDasharray="4 3" />
          <rect x={646} y={312} width={196} height={42} rx={10} fill={withinActive ? '#b45309' : '#fffbeb'} stroke="#b45309" strokeWidth={withinActive ? 2 : 1.3} />
          <text x={744} y={330} textAnchor="middle" fontSize={10.5} fontWeight={700} fill={withinActive ? '#ffffff' : '#92400e'}>
            Within Sperfeld 2010:
          </text>
          <text x={744} y={345} textAnchor="middle" fontSize={10} fill={withinActive ? '#fef3c7' : '#92400e'}>
            C. raciborskii vs. Cryptomonas
          </text>
        </g>
      </svg>
    </div>
  );
}

function ContrastPanel({ c }: { c: Contrast }) {
  const st = KIND_STYLE[c.kind];
  const Icon = st.icon;
  return (
    <Card className="p-5 sm:p-6">
      <div className="flex flex-wrap items-center gap-3">
        <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-xs font-semibold ${st.cls}`}>
          <Icon className="h-3.5 w-3.5" aria-hidden /> {st.label}
        </span>
        <span className="font-mono text-xs text-slate-600">{c.verdictShift}</span>
      </div>
      <h3 className="mt-2.5 font-serif text-xl font-semibold text-river-900 sm:text-2xl">{c.title}</h3>
      <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-600">
        {c.pair[0]} <ArrowRight className="h-3.5 w-3.5" aria-hidden /> {c.pair[1]}
      </p>
      <p className="mt-3 text-sm leading-relaxed text-slate-700">{c.summary}</p>

      <div className="mt-4 grid gap-5 lg:grid-cols-[1fr_2.1fr]">
        <div className="rounded-xl bg-slate-50 p-4">
          <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-600">
            <Equal className="h-3.5 w-3.5" aria-hidden /> Shared
          </p>
          <ul className="mt-2 space-y-1.5 text-sm text-slate-700">
            {c.whatStaysTheSame.map((x) => (
              <li key={x} className="flex gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-river-500" aria-hidden /> {x}
              </li>
            ))}
          </ul>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[500px] text-left text-sm">
            <caption className="sr-only">Dimensions that change between {c.pair[0]} and {c.pair[1]}</caption>
            <thead>
              <tr className="border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-600">
                <th scope="col" className="py-2 pr-3 font-semibold">Dimension</th>
                <th scope="col" className="py-2 pr-3 font-semibold">{c.pair[0]}</th>
                <th scope="col" className="py-2 pr-3 font-semibold">{c.pair[1]}</th>
                <th scope="col" className="py-2 font-semibold">Type</th>
              </tr>
            </thead>
            <tbody>
              {c.whatChanges.map((w) => (
                <tr key={w.dimension} className="border-b border-slate-100 align-top">
                  <td className="py-2 pr-3 font-medium text-slate-800">{w.dimension}</td>
                  <td className="py-2 pr-3 text-slate-600">{w.left}</td>
                  <td className="py-2 pr-3 text-slate-600">{w.right}</td>
                  <td className="py-2">
                    <span className={`inline-block whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-semibold ${KIND_STYLE[w.kind].cls}`}>
                      {SHORT_KIND[w.kind]}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-4 rounded-xl border-l-4 border-river-500 bg-river-50 px-4 py-3 text-sm leading-relaxed text-river-900">
        <strong>Key insight: </strong>
        {c.takeaway}
      </div>
      <div className="mt-3.5">
        <SourceList ids={c.sourceIds} compact={false} />
      </div>
    </Card>
  );
}

type KindFilter = 'all' | 'measurement' | 'meaning';

export function MeaningMeasurementExplorer() {
  const [active, setActive] = useState(contrasts[0].id);
  const [kindFilter, setKindFilter] = useState<KindFilter>('all');
  const c = contrasts.find((x) => x.id === active) ?? contrasts[0];

  return (
    <div>
      <SectionHeader eyebrow="Measurement vs. Meaning" title="Why the verdicts diverge">
        Click any bridge in the diagram to separate operational shifts from genuine shifts in hypothesis meaning.
      </SectionHeader>

      <div className="grid gap-5 xl:grid-cols-[1.25fr_1fr]">
        <Card className="flex flex-col justify-center p-4 sm:p-5">
          <ConceptMap active={active} onSelect={setActive} />
        </Card>

        <div className="flex flex-col justify-between gap-3">
          {contrasts.map((x) => {
            const st = KIND_STYLE[x.kind];
            const Icon = st.icon;
            const on = x.id === active;
            return (
              <button
                key={x.id}
                type="button"
                onClick={() => setActive(x.id)}
                aria-pressed={on}
                className={`flex-1 rounded-xl border bg-white p-4 text-left transition cursor-pointer ${
                  on ? 'border-river-500 shadow-md ring-1 ring-river-500' : 'border-slate-200 hover:border-river-200 hover:shadow-sm'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${st.cls}`}>
                    <Icon className="h-3 w-3" aria-hidden /> {st.label}
                  </span>
                  <span className="font-mono text-[11px] text-slate-600">{x.verdictShift}</span>
                </div>
                <p className="mt-1.5 font-serif text-base font-semibold leading-snug text-river-900">{x.title}</p>
                <p className="mt-0.5 text-xs text-slate-600">
                  {x.pair[0]} vs. {x.pair[1]}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-5">
        <ContrastPanel c={c} />
      </div>

      <section className="mt-8">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-serif text-xl font-semibold text-river-900">Cross-study matrix</h3>
          <Segmented<KindFilter>
            label="Filter dimensions by difference type"
            value={kindFilter}
            onChange={setKindFilter}
            options={[
              { value: 'all', label: 'All' },
              { value: 'meaning', label: 'Meaning' },
              { value: 'measurement', label: 'Measurement' },
            ]}
          />
        </div>
        <Card className="overflow-x-auto">
          <table className="w-full min-w-[740px] text-left text-sm">
            <caption className="sr-only">Cross-study comparison of measurement and meaning dimensions</caption>
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-600">
                <th scope="col" className="px-4 py-2.5 font-semibold">Dimension</th>
                {studies.map((s) => (
                  <th key={s.id} scope="col" className="px-4 py-2.5 font-semibold">
                    <span className="inline-flex items-center gap-2">
                      <StudyDot color={s.color} size={8} /> {s.shortName}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {dimensions
                .filter((d) => kindFilter === 'all' || d.kind === kindFilter)
                .map((d) => (
                  <tr key={d.dimension} className="border-b border-slate-100 align-top last:border-0">
                    <td className="px-4 py-2.5">
                      <p className="font-medium text-slate-800">{d.dimension}</p>
                      <span className={`mt-1 inline-block rounded-full border px-2 py-0.5 text-[10px] font-semibold ${KIND_STYLE[d.kind].cls}`}>
                        {SHORT_KIND[d.kind]}
                      </span>
                    </td>
                    {studies.map((s) => (
                      <td key={s.id} className="px-4 py-2.5 text-slate-600">
                        {d.values[s.id]}
                      </td>
                    ))}
                  </tr>
                ))}
            </tbody>
          </table>
        </Card>
      </section>
    </div>
  );
}
