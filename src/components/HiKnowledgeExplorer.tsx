import { useMemo, useState } from 'react';
import { ExternalLink, Search } from 'lucide-react';
import { hik } from '../data/studies';
import type { HikNode } from '../types/schema';
import { Card, SectionHeader, Segmented, SourceBadge, VerdictPill } from './ui';

type Scope = 'freshwater' | 'all';

const VERDICT_COLORS: Record<string, string> = {
  Supported: '#047857',
  Undecided: '#d97706',
  Questioned: '#be123c',
};

const FOCAL_ROWS: Record<number, { sourceId: string; bg: string; badge: string }> = {
  71: { sourceId: 'gu-e3', bg: 'bg-emerald-50/70', badge: 'bg-emerald-100 text-emerald-800' },
  95: { sourceId: 'lep-e1', bg: 'bg-rose-50/70', badge: 'bg-rose-100 text-rose-800' },
  144: { sourceId: 'spe-e1', bg: 'bg-amber-50/70', badge: 'bg-amber-100 text-amber-800' },
};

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

// Clean non-overlapping coordinates (760 x 405): BR centered, its 6 direct neighbors on inner ring, other 5 on outer ring
const POS: Record<string, [number, number]> = {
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
  const px = (id: string) => POS[id]?.[0] ?? 380;
  const py = (id: string) => POS[id]?.[1] ?? 200;

  const brNeighbors = useMemo(() => {
    const s = new Set<string>(['BR']);
    for (const l of links) {
      if (l.source === 'BR') s.add(l.target);
      if (l.target === 'BR') s.add(l.source);
    }
    return s;
  }, [links]);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full rounded-lg bg-[#f4f8f9]" role="img" aria-label="Hi Knowledge 12-hypothesis invasion biology network centered on Biotic Resistance">
      {links.map((l, idx) => {
        const touchesBr = l.source === 'BR' || l.target === 'BR';
        const touchesActive = l.source === activeId || l.target === activeId;
        return (
          <line
            key={`${l.source}-${l.target}-${idx}`}
            x1={px(l.source)}
            y1={py(l.source)}
            x2={px(l.target)}
            y2={py(l.target)}
            stroke={touchesActive ? '#0f4c5c' : touchesBr ? '#2a7f8f' : '#cbd5e1'}
            strokeWidth={touchesActive ? 2.4 : touchesBr ? 1.8 : 1}
            strokeOpacity={touchesActive ? 0.9 : touchesBr ? 0.65 : 0.45}
          />
        );
      })}

      {nodes.map((n) => {
        const cx = px(n.id);
        const cy = py(n.id);
        const total = n.n1 + n.n2 + n.n3;
        const r = Math.max(15, Math.min(26, 11 + Math.sqrt(total) * 1.05));
        const isBr = n.id === 'BR';
        const isActive = n.id === activeId;
        const isNeighbor = brNeighbors.has(n.id);
        return (
          <g
            key={n.id}
            className="cursor-pointer"
            role="button"
            tabIndex={0}
            aria-label={`${n.name}: ${n.n1} supported, ${n.n2} undecided, ${n.n3} questioned`}
            onClick={() => onSelect(n.id)}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onSelect(n.id)}
          >
            {(isBr || isActive) && (
              <circle cx={cx} cy={cy} r={r + 5} fill="none" stroke={isBr ? '#0f4c5c' : '#2a7f8f'} strokeWidth={2} strokeDasharray={isBr ? undefined : '4 3'} />
            )}
            <circle
              cx={cx}
              cy={cy}
              r={r}
              fill={isBr ? '#0f4c5c' : isActive ? '#2a7f8f' : isNeighbor ? '#ffffff' : '#f1f5f9'}
              stroke={isBr ? '#0a2f39' : isNeighbor ? '#0f4c5c' : '#94a3b8'}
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
  );
}

function NodeInspector({ node }: { node: HikNode }) {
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
          <span className="font-mono text-xs text-slate-500">n = {total} in network</span>
        </div>
        <h4 className="mt-2 font-serif text-xl font-semibold text-river-900">{node.name}</h4>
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
        <div className="mt-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Connected hypotheses ({connected.length})</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {connected.map((id) => (
              <span key={id} className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] text-slate-700">
                {id}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-5 border-t border-slate-100 pt-3 text-xs text-slate-500">
        <p className="font-mono text-[11px] text-slate-600">{node.excel_filename}</p>
        <a
          href={`https://v2020.hi-knowledge.org/invasion-biology/excel/${node.excel_filename}`}
          target="_blank"
          rel="noreferrer"
          className="mt-1 inline-flex items-center gap-1 font-medium text-river-700 hover:underline"
        >
          Official Hi Knowledge workbook <ExternalLink className="h-3 w-3" />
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

  const designGroups = useMemo(() => {
    const map = new Map<string, { Supported: number; Undecided: number; Questioned: number; total: number }>();
    for (const row of subset.design_x_verdict) {
      const label = row.design.startsWith('Observational')
        ? 'Observational / correlational'
        : row.design === 'Experimental'
          ? 'Experimental'
          : 'Experimental & observational';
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
      return (
        s.authors.toLowerCase().includes(q) ||
        s.title.toLowerCase().includes(q) ||
        s.year.includes(q) ||
        s.susceptibilityMeasure.toLowerCase().includes(q) ||
        s.taxa.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [query, verdictFilter, focalOnly]);

  return (
    <div className="space-y-8">
      <SectionHeader eyebrow="Task 1 · Hi Knowledge Invasion Biology Network" title="Where Biotic Resistance sits in the network & Excel workbook">
        Reproduced directly from the archived Hi Knowledge files (<code className="whitespace-nowrap font-mono text-xs">Biology_v1.json</code>{' '}
        and <code className="whitespace-nowrap font-mono text-xs">Hi-K_Biotic_resistance.xlsx</code>). All three focal studies in this app are
        rows inside the official freshwater subset below (<strong>#71, #95, #144</strong>).
      </SectionHeader>

      <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        <Card className="p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-serif text-lg font-semibold text-river-900">12-hypothesis network (centered on BR)</h3>
            <span className="text-xs text-slate-500">Click any node to inspect evidence counts</span>
          </div>
          <NetworkGraph activeId={activeNodeId} onSelect={setActiveNodeId} />
        </Card>
        <NodeInspector node={activeNode} />
      </div>

      <section>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h3 className="font-serif text-2xl font-semibold text-river-900">Design × verdict split in Hi-K_Biotic_resistance.xlsx</h3>
            <p className="text-sm text-slate-600">
              Both globally and in freshwater, <strong>observational</strong> tests mostly question biotic resistance while{' '}
              <strong>experimental</strong> tests mostly support it.
            </p>
          </div>
          <Segmented<Scope>
            label="Workbook scope"
            value={scope}
            onChange={setScope}
            options={[
              { value: 'freshwater', label: `Freshwater (n = ${hik.freshwater.n})` },
              { value: 'all', label: `All ecosystems (n = ${hik.all.n})` },
            ]}
          />
        </div>

        <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
          <Card className="p-5">
            <h4 className="font-serif text-lg font-semibold text-river-900">Verdict by study design</h4>
            <div className="mt-4 space-y-4">
              {designGroups.map(([label, stats]) => (
                <div key={label}>
                  <div className="mb-1.5 flex items-baseline justify-between text-sm">
                    <span className="font-medium text-slate-800">{label}</span>
                    <span className="font-mono text-xs text-slate-500">n = {stats.total}</span>
                  </div>
                  <div className="flex h-7 overflow-hidden rounded-md bg-slate-100">
                    {(['Supported', 'Undecided', 'Questioned'] as const).map((v) => {
                      const count = stats[v];
                      if (!count) return null;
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
                  <div className="mt-1 flex flex-wrap gap-3 font-mono text-[11px] text-slate-500">
                    <span>Supported: {stats.Supported}</span>
                    <span>Undecided: {stats.Undecided}</span>
                    <span>Questioned: {stats.Questioned}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-5 flex flex-wrap gap-4 border-t border-slate-100 pt-3 text-xs text-slate-600">
              {(['Supported', 'Undecided', 'Questioned'] as const).map((v) => (
                <span key={v} className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm" style={{ background: VERDICT_COLORS[v] }} /> {v}
                </span>
              ))}
            </div>
          </Card>

          <Card className="p-5">
            <h4 className="font-serif text-lg font-semibold text-river-900">Operational measures used ({scope})</h4>
            <p className="mt-1 text-xs text-slate-500">How resistance / susceptibility is measured in the workbook:</p>
            <ul className="mt-3 space-y-2 text-sm">
              {Object.entries(subset.susceptibility_measure)
                .slice(0, 6)
                .map(([m, n]) => (
                  <li key={m}>
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-700">{m}</span>
                      <span className="font-mono text-slate-500">
                        {n} ({Math.round((n / subset.n) * 100)}%)
                      </span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-river-500" style={{ width: `${(n / subset.n) * 100}%` }} />
                    </div>
                  </li>
                ))}
            </ul>
          </Card>
        </div>
      </section>

      <section>
        <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h3 className="font-serif text-2xl font-semibold text-river-900">All {hik.freshwater.n} freshwater rows in Hi-K_Biotic_resistance.xlsx</h3>
            <p className="text-sm text-slate-600">
              All three focal studies are highlighted directly in the official workbook: <strong>#71 Gu et al. (2014)</strong>,{' '}
              <strong>#95 Leprieur et al. (2008)</strong>, and <strong>#144 Sperfeld et al. (2010)</strong>.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700">
              <input type="checkbox" className="accent-river-700" checked={focalOnly} onChange={(e) => setFocalOnly(e.target.checked)} />
              Focal 3 only
            </label>
            <label className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-2 h-4 w-4 text-slate-400" aria-hidden />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter author, title, metric..."
                className="rounded-lg border border-slate-300 bg-white py-1.5 pl-8 pr-3 text-sm text-slate-800 placeholder:text-slate-400"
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

        <Card className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <th className="px-3 py-2.5 font-semibold">Row</th>
                <th className="px-3 py-2.5 font-semibold">Study</th>
                <th className="px-3 py-2.5 font-semibold">Verdict</th>
                <th className="px-3 py-2.5 font-semibold">Biodiversity → Resistance measure</th>
                <th className="px-3 py-2.5 font-semibold">Design / Setting</th>
              </tr>
            </thead>
            <tbody>
              {filteredFreshwater.map((s) => {
                const focal = FOCAL_ROWS[s.excelRow];
                return (
                  <tr key={`${s.excelRow}-${s.susceptibilityMeasure}`} className={`border-b border-slate-100 align-top last:border-0 ${focal ? focal.bg : ''}`}>
                    <td className="px-3 py-2.5 font-mono text-xs font-semibold text-slate-500">#{s.excelRow}</td>
                    <td className="px-3 py-2.5">
                      <p className="font-medium text-slate-800">
                        {s.authors} ({s.year})
                        {focal && (
                          <span className={`ml-2 rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold ${focal.badge}`}>Focal study</span>
                        )}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-600">{s.title}</p>
                      {focal && (
                        <div className="mt-1.5">
                          <SourceBadge id={focal.sourceId} compact />
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-2.5">
                      <VerdictPill verdict={s.verdict} />
                    </td>
                    <td className="px-3 py-2.5 text-xs text-slate-600">
                      <span className="font-medium text-slate-700">{s.biodiversityMeasure}</span> → {s.susceptibilityMeasure}
                    </td>
                    <td className="px-3 py-2.5 text-xs text-slate-600">
                      {s.design}
                      <span className="block text-slate-400">
                        {s.setting} · {s.habitat}
                      </span>
                    </td>
                  </tr>
                );
              })}
              {filteredFreshwater.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-sm text-slate-500">
                    No freshwater rows match the current filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </Card>
      </section>
    </div>
  );
}
