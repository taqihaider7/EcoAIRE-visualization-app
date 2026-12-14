import { useState } from 'react';
import { ArrowRight, Equal, GitFork, Layers, Ruler } from 'lucide-react';
import { contrasts, dimensions, studies } from '../data/studies';
import type { Contrast } from '../types/schema';
import { Card, SectionHeader, SourceList, StudyDot } from './ui';

const KIND_STYLE = {
  measurement: { label: 'Measurement & scale', cls: 'bg-sky-50 text-sky-800 border-sky-200', icon: Ruler, stroke: '#0369a1' },
  meaning: { label: 'Genuine meaning shift', cls: 'bg-violet-50 text-violet-800 border-violet-200', icon: GitFork, stroke: '#6d28d9' },
  both: { label: 'Measurement + meaning', cls: 'bg-teal-50 text-teal-800 border-teal-200', icon: Layers, stroke: '#0f766e' },
} as const;

/**
 * Clean 3-column conceptual genealogy diagram (viewBox 860 x 390) with zero overlapping curves or pills.
 */
function ConceptMap({ active, onSelect }: { active: string; onSelect: (id: string) => void }) {
  const cols = [
    {
      x: 150,
      family: 'A · Pre-establishment richness',
      sub: 'native count blocks new spp.',
      study: 'Leprieur et al. 2008',
      meta: 'Row #95 · Global basins · Fish',
      verdict: 'Questioned',
      color: '#be123c',
    },
    {
      x: 430,
      family: 'B · Post-establishment biomass',
      sub: 'richness suppresses invader growth',
      study: 'Gu et al. 2014',
      meta: 'Row #71 · Rivers & tanks · Fish',
      verdict: 'Supported',
      color: '#047857',
    },
    {
      x: 710,
      family: 'C · Multi-trophic & traits',
      sub: 'herbivory + traits > richness',
      study: 'Sperfeld et al. 2010',
      meta: 'Row #144 · Microcosms · Algae',
      verdict: 'Undecided',
      color: '#b45309',
    },
  ];

  const bridges = [
    { id: 'lep-vs-gu', x1: 248, x2: 332, y: 268, label: 'Scale, metric', label2: '& stage shift', color: '#0f766e', dashed: true },
    { id: 'gu-vs-spe', x1: 528, x2: 612, y: 268, label: 'Meaning shift:', label2: 'richness vs. traits', color: '#6d28d9', dashed: false },
  ];

  const withinActive = active === 'spe-within';

  return (
    <svg
      viewBox="0 0 860 395"
      className="h-auto w-full"
      role="img"
      aria-label="Conceptual genealogy of Biotic Resistance across Leprieur 2008, Gu 2014, and Sperfeld 2010"
    >
      {/* Root hypothesis node */}
      <rect x={285} y={14} width={290} height={48} rx={12} fill="#0f4c5c" />
      <text x={430} y={35} textAnchor="middle" fontSize={14} fontWeight={700} fill="#ffffff" fontFamily="Inter, sans-serif">
        Biotic Resistance Hypothesis (BR)
      </text>
      <text x={430} y={52} textAnchor="middle" fontSize={11} fill="#d6eaed">
        Elton (1958) · Hi Knowledge Excel Workbook
      </text>

      {/* Clean orthogonal-curved tree connectors from root to 3 meaning branches */}
      {cols.map((c) => (
        <g key={c.family}>
          <path
            d={`M430,62 C430,90 ${c.x},86 ${c.x},112`}
            fill="none"
            stroke="#cbd5e1"
            strokeWidth={1.7}
          />
          {/* Meaning card */}
          <rect x={c.x - 115} y={112} width={230} height={50} rx={10} fill="#f8fafc" stroke="#94a3b8" strokeWidth={1.2} />
          <text x={c.x} y={133} textAnchor="middle" fontSize={12} fontWeight={700} fill="#0a2f39">
            {c.family}
          </text>
          <text x={c.x} y={150} textAnchor="middle" fontSize={10.5} fill="#64748b">
            {c.sub}
          </text>

          {/* Connector down to study card */}
          <line x1={c.x} y1={162} x2={c.x} y2={212} stroke="#cbd5e1" strokeWidth={1.7} />

          {/* Study card */}
          <rect x={c.x - 96} y={212} width={192} height={74} rx={12} fill="#ffffff" stroke={c.color} strokeWidth={2.2} />
          <text x={c.x} y={234} textAnchor="middle" fontSize={13} fontWeight={700} fill="#0a2f39">
            {c.study}
          </text>
          <text x={c.x} y={251} textAnchor="middle" fontSize={10.5} fill="#64748b">
            {c.meta}
          </text>
          <rect x={c.x - 44} y={260} width={88} height={19} rx={9.5} fill={c.color} fillOpacity={0.12} />
          <text x={c.x} y={273} textAnchor="middle" fontSize={10.5} fontWeight={700} fill={c.color}>
            {c.verdict}
          </text>
        </g>
      ))}

      {/* Non-overlapping horizontal contrast bridges between adjacent study columns */}
      {bridges.map((b) => {
        const on = active === b.id;
        const mid = (b.x1 + b.x2) / 2;
        return (
          <g
            key={b.id}
            className="cursor-pointer"
            role="button"
            tabIndex={0}
            aria-label={`Select contrast ${b.label} ${b.label2}`}
            onClick={() => onSelect(b.id)}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onSelect(b.id)}
          >
            <line
              x1={b.x1}
              y1={249}
              x2={b.x2}
              y2={249}
              stroke={b.color}
              strokeWidth={on ? 3 : 1.8}
              strokeDasharray={b.dashed ? '5 4' : undefined}
              opacity={on ? 1 : 0.65}
            />
            <rect
              x={mid - 64}
              y={302}
              width={128}
              height={38}
              rx={10}
              fill={on ? b.color : '#ffffff'}
              stroke={b.color}
              strokeWidth={on ? 2 : 1.3}
            />
            <line x1={mid} y1={249} x2={mid} y2={302} stroke={b.color} strokeWidth={1.3} strokeDasharray="3 3" opacity={0.7} />
            <text x={mid} y={318} textAnchor="middle" fontSize={10.5} fontWeight={700} fill={on ? '#ffffff' : b.color}>
              {b.label}
            </text>
            <text x={mid} y={332} textAnchor="middle" fontSize={10} fontWeight={500} fill={on ? '#e2f3f0' : b.color}>
              {b.label2}
            </text>
          </g>
        );
      })}

      {/* Dedicated non-overlapping within-study lens beneath Sperfeld (2010) */}
      <g
        className="cursor-pointer"
        role="button"
        tabIndex={0}
        aria-label="Select within-study contrast in Sperfeld 2010"
        onClick={() => onSelect('spe-within')}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onSelect('spe-within')}
      >
        <line x1={710} y1={286} x2={710} y2={316} stroke="#b45309" strokeWidth={1.5} strokeDasharray="4 3" />
        <rect
          x={608}
          y={316}
          width={204}
          height={42}
          rx={10}
          fill={withinActive ? '#b45309' : '#fffbeb'}
          stroke="#b45309"
          strokeWidth={withinActive ? 2 : 1.3}
        />
        <text x={710} y={334} textAnchor="middle" fontSize={10.5} fontWeight={700} fill={withinActive ? '#ffffff' : '#92400e'}>
          Within Sperfeld 2010:
        </text>
        <text x={710} y={349} textAnchor="middle" fontSize={10} fill={withinActive ? '#fef3c7' : '#92400e'}>
          C. raciborskii vs. Cryptomonas traits
        </text>
      </g>
    </svg>
  );
}

function ContrastPanel({ c }: { c: Contrast }) {
  const st = KIND_STYLE[c.kind];
  const Icon = st.icon;
  return (
    <Card className="p-6">
      <div className="flex flex-wrap items-center gap-3">
        <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${st.cls}`}>
          <Icon className="h-3.5 w-3.5" /> {st.label}
        </span>
        <span className="font-mono text-xs text-slate-500">Verdict shift: {c.verdictShift}</span>
      </div>
      <h3 className="mt-3 font-serif text-2xl font-semibold text-river-900">{c.title}</h3>
      <p className="mt-1 flex flex-wrap items-center gap-2 text-sm font-medium text-slate-600">
        {c.pair[0]} <ArrowRight className="h-4 w-4 text-slate-400" /> {c.pair[1]}
      </p>
      <p className="mt-4 text-[15px] leading-relaxed text-slate-700">{c.summary}</p>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_2fr]">
        <div className="rounded-xl bg-slate-50 p-4">
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <Equal className="h-3.5 w-3.5" /> Held in common
          </p>
          <ul className="mt-2.5 space-y-2 text-sm text-slate-700">
            {c.whatStaysTheSame.map((x) => (
              <li key={x} className="flex gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-river-500" /> {x}
              </li>
            ))}
          </ul>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                <th className="py-2 pr-3 font-semibold">What changes</th>
                <th className="py-2 pr-3 font-semibold">{c.pair[0]}</th>
                <th className="py-2 pr-3 font-semibold">{c.pair[1]}</th>
                <th className="py-2 font-semibold">Type</th>
              </tr>
            </thead>
            <tbody>
              {c.whatChanges.map((w) => (
                <tr key={w.dimension} className="border-b border-slate-100 align-top">
                  <td className="py-2.5 pr-3 font-medium text-slate-800">{w.dimension}</td>
                  <td className="py-2.5 pr-3 text-slate-600">{w.left}</td>
                  <td className="py-2.5 pr-3 text-slate-600">{w.right}</td>
                  <td className="py-2.5">
                    <span className={`inline-block whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-semibold ${KIND_STYLE[w.kind].cls}`}>
                      {w.kind}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-5 rounded-xl border-l-4 border-river-500 bg-river-50 px-4 py-3.5 text-[14.5px] leading-relaxed text-river-900">
        <strong>Takeaway: </strong>
        {c.takeaway}
      </div>
      <div className="mt-4">
        <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Grounded in publication passages</p>
        <SourceList ids={c.sourceIds} compact={false} />
      </div>
    </Card>
  );
}

export function MeaningMeasurementExplorer() {
  const [active, setActive] = useState(contrasts[0].id);
  const [kindFilter, setKindFilter] = useState<'all' | 'measurement' | 'meaning'>('all');
  const c = contrasts.find((x) => x.id === active)!;

  return (
    <div>
      <SectionHeader eyebrow="Task 4 · Explaining the differences" title="Measurement differences vs. genuine meaning differences">
        Studies testing “biotic resistance” disagree both because they <strong>measure</strong> the hypothesis at different scales and stages,
        and because they change what the hypothesis <strong>means</strong> (richness competition vs. multi-trophic herbivory and functional
        traits). Click any bridge in the map or select a lens below.
      </SectionHeader>

      <div className="grid gap-6 xl:grid-cols-[1.25fr_1fr]">
        <Card className="flex flex-col justify-center p-4 sm:p-6">
          <ConceptMap active={active} onSelect={setActive} />
          <div className="mt-2 flex flex-wrap gap-5 border-t border-slate-100 pt-3 text-xs text-slate-600">
            <span className="inline-flex items-center gap-2">
              <svg width="26" height="6">
                <line x1="0" y1="3" x2="26" y2="3" stroke="#0f766e" strokeWidth="2" strokeDasharray="5 4" />
              </svg>
              measurement + invasion stage shift
            </span>
            <span className="inline-flex items-center gap-2">
              <svg width="26" height="6">
                <line x1="0" y1="3" x2="26" y2="3" stroke="#6d28d9" strokeWidth="2" />
              </svg>
              genuine meaning shift (richness vs. trophic traits)
            </span>
          </div>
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
                  <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${st.cls}`}>
                    <Icon className="h-3 w-3" /> {st.label}
                  </span>
                  <span className="font-mono text-[11px] text-slate-500">{x.verdictShift}</span>
                </div>
                <p className="mt-2 font-serif text-lg font-semibold leading-snug text-river-900">{x.title}</p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {x.pair[0]} vs. {x.pair[1]}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-6">
        <ContrastPanel c={c} />
      </div>

      <section className="mt-10">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h3 className="font-serif text-xl font-semibold text-river-900">All three workbook studies across six dimensions</h3>
            <p className="text-sm text-slate-500">Filter by rows where the hypothesis <em>meaning</em> changes vs. where only <em>measurement</em> changes.</p>
          </div>
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-sm">
            {(['all', 'meaning', 'measurement'] as const).map((k) => (
              <button
                key={k}
                type="button"
                aria-pressed={kindFilter === k}
                onClick={() => setKindFilter(k)}
                className={`rounded-md px-3 py-1.5 font-medium capitalize cursor-pointer ${
                  kindFilter === k ? 'bg-white text-river-700 shadow-sm ring-1 ring-slate-200' : 'text-slate-600'
                }`}
              >
                {k}
              </button>
            ))}
          </div>
        </div>
        <Card className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3 font-semibold">Dimension</th>
                {studies.map((s) => (
                  <th key={s.id} className="px-4 py-3 font-semibold">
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
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-800">{d.dimension}</p>
                      <span className={`mt-1 inline-block rounded-full border px-2 py-0.5 text-[11px] font-semibold ${KIND_STYLE[d.kind].cls}`}>
                        {d.kind}
                      </span>
                    </td>
                    {studies.map((s) => (
                      <td key={s.id} className="px-4 py-3 text-slate-600">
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
