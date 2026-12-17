import { useMemo, useState, type KeyboardEvent } from 'react';
import { ExternalLink, Search } from 'lucide-react';
import { hik, studies } from '../data/studies';
import type { HikNode, StudyId, Verdict } from '../types/schema';
import { Card, SectionHeader, Segmented, SourceBadge, VerdictPill } from './ui';

type Scope = 'freshwater' | 'all';

const VERDICT_COLORS: Record<string, string> = {
  Supported: '#047857',
  Undecided: '#d97706',
  Questioned: '#be123c',
};

const FOCAL_SOURCE: Record<StudyId, string> = {
  leprieur2008: 'lep-e1',
  gu2014: 'gu-e3',
  sperfeld2010: 'spe-e1',
};

const FOCAL_STYLE: Record<Verdict, { bg: string; badge: string }> = {
  Supported: { bg: 'bg-emerald-50/70', badge: 'bg-emerald-100 text-emerald-800' },
  Questioned: { bg: 'bg-rose-50/70', badge: 'bg-rose-100 text-rose-800' },
  Undecided: { bg: 'bg-amber-50/70', badge: 'bg-amber-100 text-amber-800' },
};

/** Map Hi Knowledge workbook row numbers of the three focal studies to their trace drawer source. */
const FOCAL_ROWS: Record<number, { sourceId: string; bg: string; badge: string }> = Object.fromEntries(
  studies.map((s) => [
    s.hiKnowledge.excelRow,
    { sourceId: FOCAL_SOURCE[s.id], ...FOCAL_STYLE[s.verdict] },
  ]),
);

const SHORT_LABEL: Record<string, string> = {
  BR: 'Biotic resistance',
  ER: 'Enemy release',
  EICA: 'Increased competitive ability',
  SDH: 'Shifting defense',
  PH: 'Phenotypic plasticity',
  ISH: 'Island susceptibility',
  DN: "Darwin's naturalization",
  LS: 'Limiting similarity',
  DS: 'Disturbance',
  IM: 'Invasional meltdown',
  PP: 'Propagule pressure',
  TEN: 'Tens rule',
};

export const POS: Record<string, [number, number]> = {
  BR: [315, 200],
  ER: [185, 110],
  EICA: [345, 76],
  SDH: [468, 128],
  PH: [458, 272],
  ISH: [320, 326],
  DN: [162, 268],
  LS: [72, 184],
  DS: [616, 76],
  PP: [676, 176],
  IM: [630, 290],
  TEN: [536, 354],
};

function NetworkGraph({ activeId, onSelect }: { activeId: string; onSelect: (id: string) => void }) {
  const nodes = hik.network.nodes;
  const links = hik.network.links;
  const W = 760;
  const H = 405;

  // Deterministic fallback layout if a new hypothesis node is added without a POS entry.
  const posFor = (id: string): [number, number] => {
    const known = POS[id];
    if (known) return known;
    const i = Math.max(0, nodes.findIndex((n) => n.id === id));
    return [70 + (i % 6) * 124, 80 + Math.floor(i / 6) * 140];
  };

  const brNeighbors = useMemo(() => {
    const s = new Set<string>(['BR']);
    for (const l of links) {
      if (l.source === 'BR') s.add(l.target);
      if (l.target === 'BR') s.add(l.source);
    }
    return s;
  }, [links]);

  const onKey = (e: KeyboardEvent<SVGGElement>, id: string) => {
    if (e.key === 'Enter' || e.key === ' ') {
      if (e.key === ' ') e.preventDefault();
      onSelect(id);
    }
  };

  return (
    <div className="overflow-x-auto">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-auto w-full min-w-[680px] rounded-lg bg-[#f4f8f9]"
        role="group"
        aria-labelledby="hik-network-title hik-network-desc"
      >
        <title id="hik-network-title">Hi Knowledge 12-hypothesis invasion biology network centered on Biotic Resistance</title>
        <desc id="hik-network-desc">
          Node size reflects the total number of coded studies. Select a node to inspect its verdict split and links, or use the
          hypothesis node selector above the chart.
        </desc>
        {links.map((l, idx) => {
          const touchesBr = l.source === 'BR' || l.target === 'BR';
          const touchesActive = l.source === activeId || l.target === activeId;
          const [x1, y1] = posFor(l.source);
          const [x2, y2] = posFor(l.target);
          return (
            <line
              key={`${l.source}-${l.target}-${idx}`}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={touchesActive ? '#0f4c5c' : touchesBr ? '#2a7f8f' : '#cbd5e1'}
              strokeWidth={touchesActive ? 2.4 : touchesBr ? 1.8 : 1}
              strokeOpacity={touchesActive ? 0.9 : touchesBr ? 0.65 : 0.45}
            />
          );
        })}

        {nodes.map((n) => {
          const [cx, cy] = posFor(n.id);
          const total = n.n1 + n.n2 + n.n3;
          const r = Math.max(15, Math.min(26, 11 + Math.sqrt(total) * 1.05));
          const isBr = n.id === 'BR';
          const isActive = n.id === activeId;
          const isNeighbor = brNeighbors.has(n.id);
          return (
            <g
              key={n.id}
              className="svg-control"
              role="button"
              tabIndex={0}
              aria-pressed={isActive}
              aria-label={`${n.name}: ${n.n1} supported, ${n.n2} undecided, ${n.n3} questioned`}
              onClick={() => onSelect(n.id)}
              onKeyDown={(e) => onKey(e, n.id)}
            >
              {(isBr || isActive) && (
                <circle cx={cx} cy={cy} r={r + 5} fill="none" stroke={isBr ? '#0f4c5c' : '#2a7f8f'} strokeWidth={2} strokeDasharray={isBr ? undefined : '4 3'} />
              )}
              <circle
                cx={cx}
                cy={cy}
                r={r}
                fill={isBr ? '#0f4c5c' : isActive ? '#2a7f8f' : isNeighbor ? '#ffffff' : '#f1f5f9'}
                stroke={isBr ? '#0a2f39' : isNeighbor ? '#0f4c5c' : '#64748b'}
                strokeWidth={isBr || isActive ? 2.2 : 1.4}
              />
              <text x={cx} y={cy + 4} textAnchor="middle" fontSize={11} fontWeight={700} fill={isBr || isActive ? '#ffffff' : '#0a2f39'} fontFamily="JetBrains Mono, monospace">
                {n.id}
              </text>
              <text x={cx} y={cy + r + 14} textAnchor="middle" fontSize={10.5} fontWeight={isBr || isActive ? 700 : 500} fill={isBr || isActive ? '#0a2f39' : '#475569'}>
                {SHORT_LABEL[n.id] ?? n.name}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function NodeInspector({ node, onSelect }: { node: HikNode; onSelect: (id: string) => void }) {
  const total = node.n1 + node.n2 + node.n3;
  const rows = [
    { label: 'Supported', n: node.n1, color: VERDICT_COLORS.Supported },
    { label: 'Undecided', n: node.n2, color: VERDICT_COLORS.Undecided },
    { label: 'Questioned', n: node.n3, color: VERDICT_COLORS.Questioned },
  ];
  const connected = hik.network.links
    .filter((l) => l.source === node.id || l.target === node.id)
    .map((l) => (l.source === node.id ? l.target : l.source));

  return (
    <Card className="flex flex-col justify-between p-5">
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="rounded bg-river-100 px-2 py-0.5 font-mono text-xs font-bold text-river-900">{node.id}</span>
          <span className="font-mono text-xs text-slate-600">n = {total}</span>
        </div>
        <h3 className="mt-2 font-serif text-xl font-semibold text-river-900">{node.name}</h3>
        <div className="mt-4 space-y-2.5">
          {rows.map((r) => {
            const pct = total ? (r.n / total) * 100 : 0;
            return (
              <div key={r.label}>
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-slate-700">{r.label}</span>
                  <span className="font-mono text-slate-600">
                    {r.n} ({pct.toFixed(0)}%)
                  </span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full" style={{ width: `${pct}%`, background: r.color }} />
                </div>
              </div>
            );
          })}
        </div>
        {connected.length > 0 && (
          <div className="mt-4">
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-600">Connected hypotheses</p>
            <div className="flex flex-wrap gap-1.5">
              {connected.map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelect(id)}
                  aria-label={`Inspect connected hypothesis ${id}: ${SHORT_LABEL[id] ?? id}`}
                  className="inline-flex min-h-7 items-center rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] text-slate-700 transition hover:border-river-500 hover:bg-river-50 cursor-pointer"
                >
                  <span className="font-mono font-semibold">{id}</span>
                  <span className="ml-1">{SHORT_LABEL[id] ?? ''}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="mt-5 border-t border-slate-100 pt-3 text-xs">
        <a
          href={`https://v2020.hi-knowledge.org/invasion-biology/excel/${encodeURIComponent(node.excel_filename)}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 font-medium text-river-700 hover:underline"
        >
          {node.excel_filename} <ExternalLink className="h-3 w-3" aria-hidden />
        </a>
      </div>
    </Card>
  );
}

export function HiKnowledgeExplorer() {
  const [activeNodeId, setActiveNodeId] = useState('BR');
  const [scope, setScope] = useState<Scope>('freshwater');
  const [query, setQuery] = useState('');
  const [verdictFilter, setVerdictFilter] = useState<'All' | 'Supported' | 'Undecided' | 'Questioned'>('All');
  const [focalOnly, setFocalOnly] = useState(false);

  const activeNode = hik.network.nodes.find((n) => n.id === activeNodeId) ?? hik.network.nodes[0];
  const subset = scope === 'freshwater' ? hik.freshwater : hik.all;
  const scopeLabel = scope === 'freshwater' ? 'freshwater & mixed-habitat' : 'all ecosystems';
  const strictFreshwater = useMemo(
    () => hik.freshwaterStudies.filter((s) => s.habitat.toLowerCase() === 'freshwater').length,
    [],
  );

  const designGroups = useMemo(() => {
    const map = new Map<string, { Supported: number; Undecided: number; Questioned: number; total: number }>();
    for (const row of subset.design_x_verdict) {
      const label = row.design.startsWith('Observational')
        ? 'Observational'
        : row.design === 'Experimental'
          ? 'Experimental'
          : 'Mixed';
      const cur = map.get(label) ?? { Supported: 0, Undecided: 0, Questioned: 0, total: 0 };
      if (row.verdict === 'Supported' || row.verdict === 'Undecided' || row.verdict === 'Questioned') {
        cur[row.verdict] += row.n;
      }
      cur.total += row.n;
      map.set(label, cur);
    }
    return [...map.entries()].sort((a, b) => b[1].total - a[1].total);
  }, [subset]);

  const filteredFreshwater = useMemo(() => {
    const q = query.trim().toLowerCase();
    return hik.freshwaterStudies.filter((s) => {
      if (focalOnly && !(s.excelRow in FOCAL_ROWS)) return false;
      if (verdictFilter !== 'All' && s.verdict !== verdictFilter) return false;
      if (!q) return true;
      const haystack = [
        s.authors,
        s.title,
        s.year,
        s.journal,
        s.verdict,
        s.biodiversityMeasure,
        s.susceptibilityMeasure,
        s.design,
        s.setting,
        s.habitat,
        s.taxa.join(' '),
        s.continents.join(' '),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [query, verdictFilter, focalOnly]);

  const hasActiveFilter = Boolean(query.trim()) || verdictFilter !== 'All' || focalOnly;
  const clearFilters = () => {
    setQuery('');
    setVerdictFilter('All');
    setFocalOnly(false);
  };

  const metricEntries = Object.entries(subset.susceptibility_measure);

  return (
    <div className="space-y-8">
      <SectionHeader eyebrow="Hi Knowledge Network" title="Biotic Resistance in the official corpus">
        Click any hypothesis node or inspect the {hik.freshwater.n} workbook rows whose habitat matches freshwater from{' '}
        <code className="whitespace-nowrap font-mono text-xs">Hi-K_Biotic_resistance.xlsx</code>.
      </SectionHeader>

      <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        <Card className="p-4 sm:p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
              Hypothesis node
              <select
                value={activeNodeId}
                onChange={(e) => setActiveNodeId(e.target.value)}
                className="min-h-8 rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs text-slate-800"
              >
                {hik.network.nodes.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.id} — {n.name}
                  </option>
                ))}
              </select>
            </label>
            <p className="text-[11px] text-slate-600">Circle size = coded studies · thick links touch the selected node</p>
          </div>
          <NetworkGraph activeId={activeNodeId} onSelect={setActiveNodeId} />
        </Card>
        <NodeInspector node={activeNode} onSelect={setActiveNodeId} />
      </div>

      <section>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-serif text-xl font-semibold text-river-900">Design × verdict split</h3>
          <Segmented<Scope>
            label="Workbook scope"
            value={scope}
            onChange={setScope}
            options={[
              { value: 'freshwater', label: `Freshwater & mixed (n = ${hik.freshwater.n})` },
              { value: 'all', label: `All ecosystems (n = ${hik.all.n})` },
            ]}
          />
        </div>

        <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
          <Card className="p-5">
            <div className="space-y-4">
              {designGroups.map(([label, stats]) => (
                <div key={label}>
                  <div className="mb-1 flex items-baseline justify-between text-sm">
                    <span className="font-medium text-slate-800">{label}</span>
                    <span className="font-mono text-xs text-slate-600">n = {stats.total}</span>
                  </div>
                  <div className="flex h-7 overflow-hidden rounded-md bg-slate-100">
                    {(['Supported', 'Undecided', 'Questioned'] as const).map((v) => {
                      const count = stats[v];
                      if (!count || !stats.total) return null;
                      const pct = (count / stats.total) * 100;
                      return (
                        <div
                          key={v}
                          style={{ width: `${pct}%`, background: VERDICT_COLORS[v] }}
                          className="flex items-center justify-center text-[11px] font-semibold text-white"
                          title={`${label} — ${v}: ${count} (${pct.toFixed(1)}%)`}
                        >
                          {pct >= 14 ? `${Math.round(pct)}%` : ''}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap gap-4 border-t border-slate-100 pt-3 text-xs text-slate-600">
              {(['Supported', 'Undecided', 'Questioned'] as const).map((v) => (
                <span key={v} className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm" style={{ background: VERDICT_COLORS[v] }} aria-hidden /> {v}
                </span>
              ))}
            </div>
          </Card>

          <Card className="p-5">
            <h4 className="font-serif text-base font-semibold text-river-900">Resistance metrics — {scopeLabel}</h4>
            <ul className="mt-3 space-y-2 text-sm">
              {metricEntries.map(([m, n]) => (
                <li key={m}>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-700">{m}</span>
                    <span className="font-mono text-slate-600">{n}</span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-river-500" style={{ width: `${subset.n ? (n / subset.n) * 100 : 0}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </section>

      <section>
        <div className="mb-1 flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-serif text-xl font-semibold text-river-900">Freshwater &amp; mixed-habitat studies</h3>
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700">
              <input type="checkbox" className="accent-river-700" checked={focalOnly} onChange={(e) => setFocalOnly(e.target.checked)} />
              Focal 3 only
            </label>
            <label className="relative">
              <span className="sr-only">Filter studies</span>
              <Search className="pointer-events-none absolute left-2.5 top-2 h-4 w-4 text-slate-500" aria-hidden />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter studies..."
                className="min-h-8 rounded-lg border border-slate-300 bg-white py-1.5 pl-8 pr-3 text-sm text-slate-800 placeholder:text-slate-500"
              />
            </label>
            <Segmented<'All' | 'Supported' | 'Undecided' | 'Questioned'>
              label="Filter freshwater workbook by verdict"
              value={verdictFilter}
              onChange={setVerdictFilter}
              options={[
                { value: 'All', label: 'All' },
                { value: 'Supported', label: 'Supported' },
                { value: 'Undecided', label: 'Undecided' },
                { value: 'Questioned', label: 'Questioned' },
              ]}
            />
          </div>
        </div>
        <p className="mb-3 text-xs text-slate-600">
          Showing {filteredFreshwater.length} of {hik.freshwater.n}. The workbook filter matches any habitat containing
          “freshwater”: {strictFreshwater} strictly freshwater tests plus {hik.freshwater.n - strictFreshwater} mixed-habitat tests.
        </p>

        <Card className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <caption className="sr-only">Freshwater and mixed-habitat studies from the Hi Knowledge Biotic Resistance workbook</caption>
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-600">
                <th scope="col" className="px-3 py-2.5 font-semibold">Study</th>
                <th scope="col" className="px-3 py-2.5 font-semibold">Verdict</th>
                <th scope="col" className="px-3 py-2.5 font-semibold">Measures</th>
                <th scope="col" className="px-3 py-2.5 font-semibold">Design</th>
              </tr>
            </thead>
            <tbody>
              {filteredFreshwater.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-sm text-slate-600">
                    No studies match the current filters.{' '}
                    <button type="button" onClick={clearFilters} className="font-semibold text-river-700 underline cursor-pointer">
                      Clear filters
                    </button>
                  </td>
                </tr>
              )}
              {filteredFreshwater.map((s) => {
                const focal = FOCAL_ROWS[s.excelRow];
                return (
                  <tr key={`${s.excelRow}-${s.susceptibilityMeasure}`} className={`border-b border-slate-100 align-top last:border-0 ${focal ? focal.bg : ''}`}>
                    <td className="px-3 py-2.5">
                      <p className="font-medium text-slate-800">
                        {s.authors} ({s.year})
                        {focal && <span className={`ml-2 rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold ${focal.badge}`}>Focal</span>}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-700">{s.title}</p>
                      <p className="mt-0.5 text-[11px] text-slate-600">{s.journal}</p>
                      <p className="mt-1 flex flex-wrap gap-x-2 text-[11px] text-slate-600">
                        <span>{s.habitat}</span>
                        <span aria-hidden>·</span>
                        <span>{s.continents.length ? s.continents.join(', ') : 'Continent not coded'}</span>
                        {s.taxa.length > 0 && (
                          <>
                            <span aria-hidden>·</span>
                            <span>{s.taxa.slice(0, 2).join(', ')}</span>
                          </>
                        )}
                      </p>
                      {focal && (
                        <div className="mt-1">
                          <SourceBadge id={focal.sourceId} compact />
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-2.5">
                      <VerdictPill verdict={s.verdict} />
                    </td>
                    <td className="px-3 py-2.5 text-xs text-slate-600">
                      {s.biodiversityMeasure} → {s.susceptibilityMeasure}
                    </td>
                    <td className="px-3 py-2.5 text-xs text-slate-600">
                      {s.design}
                      <span className="block text-slate-500">{s.setting}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
        {hasActiveFilter && filteredFreshwater.length > 0 && (
          <button type="button" onClick={clearFilters} className="mt-2 text-xs font-medium text-river-700 underline cursor-pointer">
            Clear filters
          </button>
        )}
      </section>
    </div>
  );
}
