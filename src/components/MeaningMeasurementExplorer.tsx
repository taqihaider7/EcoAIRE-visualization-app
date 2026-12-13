import { useState } from 'react';
import { ArrowRight, Equal, GitFork, Ruler } from 'lucide-react';
import { contrasts, dimensions, studies } from '../data/studies';
import type { Contrast } from '../types/schema';
import { Card, SectionHeader, SourceList, StudyDot } from './ui';

const KIND_STYLE = {
  measurement: { label: 'Difference in measurement', cls: 'bg-sky-50 text-sky-800 border-sky-200', icon: Ruler, stroke: '#0369a1' },
  meaning: { label: 'Difference in meaning', cls: 'bg-violet-50 text-violet-800 border-violet-200', icon: GitFork, stroke: '#6d28d9' },
  both: { label: 'Measurement and meaning', cls: 'bg-slate-50 text-slate-800 border-slate-200', icon: GitFork, stroke: '#334155' },
} as const;

// Node layout for the conceptual map (viewBox 820 × 360)
const N = {
  root: { x: 410, y: 44, label: 'Biotic resistance (BR)', sub: 'Elton 1958 · Hi Knowledge' },
  A: { x: 215, y: 150, label: 'A · Diversity confers resistance', sub: 'competition among residents' },
  B: { x: 610, y: 150, label: 'B · Resident enemies resist', sub: 'predation on the invader' },
  lep: { x: 105, y: 280, label: 'Leprieur 2008', sub: 'basins · observational', color: '#be123c', verdict: 'Questioned' },
  pet: { x: 330, y: 280, label: 'Petruzzella 2018', sub: 'mesocosms · experiment', color: '#047857', verdict: 'Supported' },
  c1: { x: 525, y: 280, label: 'Cuthbert · Exp. 1', sub: 'single prey', color: '#b45309', verdict: 'Resistance apparent' },
  c2: { x: 715, y: 280, label: 'Cuthbert · Exp. 2', sub: 'two prey', color: '#b45309', verdict: 'Resistance fails' },
} as const;

const ARCS: { contrast: string; from: keyof typeof N; to: keyof typeof N; lift: number }[] = [
  { contrast: 'lep-vs-pet', from: 'lep', to: 'pet', lift: 52 },
  { contrast: 'cut-exp1-vs-exp2', from: 'c1', to: 'c2', lift: 44 },
  { contrast: 'pet-vs-cut', from: 'pet', to: 'c2', lift: 122 },
];

function ConceptMap({ active, onSelect }: { active: string; onSelect: (id: string) => void }) {
  const tree: [keyof typeof N, keyof typeof N][] = [
    ['root', 'A'],
    ['root', 'B'],
    ['A', 'lep'],
    ['A', 'pet'],
    ['B', 'c1'],
    ['B', 'c2'],
  ];
  return (
    <svg viewBox="0 0 820 410" className="h-auto w-full" role="img" aria-label="Conceptual map: two meaning families of the biotic resistance hypothesis and the studies testing them">
      {tree.map(([a, b]) => (
        <path key={a + b} d={`M${N[a].x},${N[a].y + 22} C${N[a].x},${(N[a].y + N[b].y) / 2} ${N[b].x},${(N[a].y + N[b].y) / 2} ${N[b].x},${N[b].y - 24}`} fill="none" stroke="#cbd5e1" strokeWidth={1.5} />
      ))}

      {ARCS.map((arc) => {
        const c = contrasts.find((x) => x.id === arc.contrast)!;
        const a = N[arc.from];
        const b = N[arc.to];
        const y = a.y + 34;
        const mid = (a.x + b.x) / 2;
        const on = active === arc.contrast;
        const st = KIND_STYLE[c.kind];
        return (
          <g key={arc.contrast} className="cursor-pointer" onClick={() => onSelect(arc.contrast)} role="button" tabIndex={0} aria-label={`Show contrast: ${c.title}`} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onSelect(arc.contrast)}>
            <path d={`M${a.x},${y} Q${mid},${y + arc.lift} ${b.x},${y}`} fill="none" stroke="transparent" strokeWidth={18} />
            <path d={`M${a.x},${y} Q${mid},${y + arc.lift} ${b.x},${y}`} fill="none" stroke={st.stroke} strokeWidth={on ? 3 : 1.6} strokeDasharray={c.kind === 'meaning' ? '0' : '6 5'} opacity={on ? 1 : 0.45} />
            <rect x={mid - 74} y={y + arc.lift / 2 - 2} width={148} height={22} rx={11} fill={on ? st.stroke : '#fff'} stroke={st.stroke} strokeWidth={1} />
            <text x={mid} y={y + arc.lift / 2 + 13} textAnchor="middle" fontSize={11} fontWeight={600} fill={on ? '#fff' : st.stroke}>
              {c.kind === 'meaning' ? 'meaning differs' : 'measurement differs'}
            </text>
          </g>
        );
      })}

      {(Object.keys(N) as (keyof typeof N)[]).map((k) => {
        const n = N[k];
        const leaf = 'color' in n;
        const w = k === 'root' ? 220 : leaf ? 150 : 230;
        return (
          <g key={k}>
            <rect x={n.x - w / 2} y={n.y - 22} width={w} height={44} rx={10} fill={k === 'root' ? '#0f4c5c' : '#fff'} stroke={leaf ? (n as { color: string }).color : '#0f4c5c'} strokeWidth={leaf ? 2 : 1.2} />
            <text x={n.x} y={n.y - 3} textAnchor="middle" fontSize={k === 'root' ? 14 : 12.5} fontWeight={700} fill={k === 'root' ? '#fff' : '#0a2f39'} fontFamily="Inter, sans-serif">
              {n.label}
            </text>
            <text x={n.x} y={n.y + 13} textAnchor="middle" fontSize={10.5} fill={k === 'root' ? '#d6eaed' : '#64748b'}>
              {n.sub}
            </text>
            {leaf && (
              <text x={n.x} y={n.y + 40} textAnchor="middle" fontSize={11} fontWeight={700} fill={(n as { color: string }).color}>
                {(n as { verdict: string }).verdict}
              </text>
            )}
          </g>
        );
      })}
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
        <span className="font-mono text-xs text-slate-500">Verdict: {c.verdictShift}</span>
      </div>
      <h3 className="mt-3 font-serif text-2xl font-semibold text-river-900">{c.title}</h3>
      <p className="mt-1 flex flex-wrap items-center gap-2 text-sm font-medium text-slate-600">
        {c.pair[0]} <ArrowRight className="h-4 w-4 text-slate-400" /> {c.pair[1]}
      </p>
      <p className="mt-4 text-[15px] leading-relaxed text-slate-700">{c.summary}</p>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_2fr]">
        <div className="rounded-lg bg-slate-50 p-4">
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <Equal className="h-3.5 w-3.5" /> Held in common
          </p>
          <ul className="mt-2 space-y-1.5 text-sm text-slate-700">
            {c.whatStaysTheSame.map((x) => (
              <li key={x} className="flex gap-2">
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-slate-400" /> {x}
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
                  <td className="py-2 pr-3 font-medium text-slate-800">{w.dimension}</td>
                  <td className="py-2 pr-3 text-slate-600">{w.left}</td>
                  <td className="py-2 pr-3 text-slate-600">{w.right}</td>
                  <td className="py-2">
                    <span className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${KIND_STYLE[w.kind].cls}`}>{w.kind}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-5 rounded-lg border-l-4 border-river-500 bg-river-50 px-4 py-3 text-[15px] leading-relaxed text-river-900">
        <strong>Interpretation. </strong>
        {c.takeaway}
      </div>
      <div className="mt-4">
        <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Grounded in</p>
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
      <SectionHeader eyebrow="Task 4 · Explaining the differences" title="Measurement vs. meaning">
        Two studies can disagree because they <strong>measure</strong> the same idea differently (scale, design, metric) — or because they test a{' '}
        <strong>different idea</strong> under the same name. Click an arc or a lens below.
      </SectionHeader>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_1fr]">
        <Card className="p-4 sm:p-6">
          <ConceptMap active={active} onSelect={setActive} />
          <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-600">
            <span className="inline-flex items-center gap-2">
              <svg width="28" height="6"><line x1="0" y1="3" x2="28" y2="3" stroke="#0369a1" strokeWidth="2" strokeDasharray="6 5" /></svg> measurement differs (same meaning)
            </span>
            <span className="inline-flex items-center gap-2">
              <svg width="28" height="6"><line x1="0" y1="3" x2="28" y2="3" stroke="#6d28d9" strokeWidth="2" /></svg> meaning differs
            </span>
          </div>
        </Card>
        <div className="flex flex-col gap-3">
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
                className={`rounded-xl border bg-white p-4 text-left transition cursor-pointer ${on ? 'border-river-500 shadow-md ring-1 ring-river-500' : 'border-slate-200 hover:border-river-200'}`}
              >
                <div className="flex items-center justify-between gap-3">
                  <span className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${st.cls}`}>
                    <Icon className="h-3 w-3" /> {st.label}
                  </span>
                  <span className="font-mono text-[11px] text-slate-500">{x.verdictShift}</span>
                </div>
                <p className="mt-2 font-serif text-lg font-semibold text-river-900">{x.title}</p>
                <p className="text-sm text-slate-600">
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
            <h3 className="font-serif text-xl font-semibold text-river-900">All three studies on six dimensions</h3>
            <p className="text-sm text-slate-500">Rows tagged “meaning” change what the hypothesis claims; rows tagged “measurement” change only how it is observed.</p>
          </div>
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-sm">
            {(['all', 'meaning', 'measurement'] as const).map((k) => (
              <button key={k} type="button" aria-pressed={kindFilter === k} onClick={() => setKindFilter(k)} className={`rounded-md px-3 py-1.5 font-medium capitalize cursor-pointer ${kindFilter === k ? 'bg-white text-river-700 shadow-sm ring-1 ring-slate-200' : 'text-slate-600'}`}>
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
                      <span className={`mt-1 inline-block rounded-full border px-2 py-0.5 text-[11px] font-semibold ${KIND_STYLE[d.kind].cls}`}>{d.kind}</span>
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
