import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { scaleBand, scaleLinear } from 'd3-scale';
import { evidence, studyById, supplementary } from '../data/studies';
import type { StudyId } from '../types/schema';
import { Card, SectionHeader, Segmented, SourceBadge, StudyDot, VerdictPill } from './ui';

const STUDY_IMG: Record<StudyId, string> = {
  leprieur2008: './images/study-leprieur.jpg',
  gu2014: './images/study-gu.jpg',
  sperfeld2010: './images/study-sperfeld.jpg',
};

function ChartFrame({
  title,
  sourceId,
  caption,
  children,
  controls,
}: {
  title: string;
  sourceId: string;
  caption?: ReactNode;
  children: ReactNode;
  controls?: ReactNode;
}) {
  return (
    <Card className="flex flex-col p-5">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <h4 className="font-serif text-lg font-semibold text-river-900">{title}</h4>
        <SourceBadge id={sourceId} compact />
      </div>
      {controls && <div className="mb-3">{controls}</div>}
      <div className="flex-1">{children}</div>
      {caption && <p className="mt-2.5 text-xs leading-relaxed text-slate-500">{caption}</p>}
    </Card>
  );
}

function Readout({ text }: { text: string | null }) {
  return (
    <div className="mt-1 min-h-[20px] font-mono text-xs text-slate-600" aria-live="polite">
      {text ?? <span className="text-slate-400">Hover or focus a mark for exact values.</span>}
    </div>
  );
}

const GROUP_COLOR: Record<string, string> = {
  'Human activity': '#475569',
  'Environment (biotic acceptance)': '#2a7f8f',
  'Native richness': '#be123c',
  'Biotic acceptance': '#2a7f8f',
  'Biotic resistance': '#be123c',
};

// ------------------------------------------------------------------ 1. Leprieur et al. 2008 (Row 95)

const LEVEL_STYLE: Record<number, { color: string; label: string }> = {
  1: { color: '#7fb8c4', label: '0–5 %' },
  2: { color: '#e0a43a', label: '5–25 %' },
  3: { color: '#be123c', label: '25–95 % (hotspot)' },
  0: { color: '#94a3b8', label: 'unclassified' },
};

function BasinMap() {
  const [levels, setLevels] = useState<number[]>([1, 2, 3]);
  const [query, setQuery] = useState('');
  const [hover, setHover] = useState<string | null>(null);
  const W = 720;
  const H = 305;
  const x = scaleLinear().domain([-180, 180]).range([0, W]);
  const y = scaleLinear().domain([75, -57]).range([0, H]);
  const basins = supplementary.leprieur2008.basins;
  const counts = supplementary.leprieur2008.levelCounts;
  const levelKey: Record<number, string> = { 0: 'unclassified', 1: '0–5 %', 2: '5–25 %', 3: '25–95 %' };

  const q = query.trim().toLowerCase();
  const matches = useMemo(() => (q ? basins.filter((b) => b[3].toLowerCase().includes(q)) : []), [basins, q]);

  return (
    <ChartFrame
      title="1,055 river basins worldwide (Dataset S1)"
      sourceId="lep-d1"
      caption="Filter invasion classes or search any river basin (e.g. Amazon, Rhine, Mississippi). Hotspots track economically developed regions."
      controls={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {[1, 2, 3].map((l) => {
              const on = levels.includes(l);
              return (
                <button
                  key={l}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setLevels((c) => (on ? c.filter((v) => v !== l) : [...c, l]))}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium cursor-pointer ${
                    on ? 'border-slate-300 bg-white text-slate-800' : 'border-dashed border-slate-300 text-slate-400'
                  }`}
                >
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: on ? LEVEL_STYLE[l].color : '#cbd5e1' }} />
                  {LEVEL_STYLE[l].label} <span className="font-mono text-[11px] text-slate-500">({counts[levelKey[l]]})</span>
                </button>
              );
            })}
          </div>
          <label className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Find river (e.g. Rhine, Amazon)..."
              className="rounded-lg border border-slate-300 bg-white py-1 pl-8 pr-3 text-xs text-slate-800 placeholder:text-slate-400"
            />
          </label>
        </div>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full rounded-lg bg-[#f1f6f8]" role="img" aria-label="Global river basin invasion map">
        {[-120, -60, 0, 60, 120].map((lon) => (
          <line key={lon} x1={x(lon)} x2={x(lon)} y1={0} y2={H} stroke="#dbe7eb" />
        ))}
        {[-30, 0, 30, 60].map((lat) => (
          <line key={lat} y1={y(lat)} y2={y(lat)} x1={0} x2={W} stroke={lat === 0 ? '#c4d6dc' : '#dbe7eb'} />
        ))}
        {basins
          .filter((b) => levels.includes(b[2]))
          .sort((a, b) => a[2] - b[2])
          .map((b) => {
            const hit = q && b[3].toLowerCase().includes(q);
            return (
              <circle
                key={b[3] + b[0]}
                cx={x(b[0])}
                cy={y(b[1])}
                r={hit ? 6 : b[2] === 3 ? 3.3 : 2.4}
                fill={LEVEL_STYLE[b[2]].color}
                fillOpacity={q ? (hit ? 1 : 0.16) : 0.85}
                stroke={hit ? '#0a2f39' : '#fff'}
                strokeWidth={hit ? 1.8 : 0.4}
                onMouseEnter={() => setHover(`${b[3]} · ${LEVEL_STYLE[b[2]].label} · ${b[1].toFixed(1)}°, ${b[0].toFixed(1)}°`)}
                onMouseLeave={() => setHover(null)}
              >
                <title>{`${b[3]} — ${LEVEL_STYLE[b[2]].label}`}</title>
              </circle>
            );
          })}
      </svg>
      <Readout
        text={
          hover ??
          (q
            ? matches.length
              ? `${matches.length} basin${matches.length > 1 ? 's' : ''} matched: ${matches
                  .slice(0, 4)
                  .map((m) => `${m[3]} (${LEVEL_STYLE[m[2]].label})`)
                  .join(' · ')}`
              : `No basins matching “${query}”.`
            : null)
        }
      />
    </ChartFrame>
  );
}

function PartitionChart() {
  const rows = evidence.leprieur2008.partitioning;
  const [hover, setHover] = useState<string | null>(null);
  const W = 560;
  const rowH = 30;
  const M = { l: 170, r: 40, t: 8, b: 26 };
  const H = M.t + M.b + rows.length * rowH;
  const x = scaleLinear().domain([0, 50]).range([M.l, W - M.r]);
  return (
    <ChartFrame
      title="Independent effects (Table 2, n = 597)"
      sourceId="lep-e2"
      caption="Human activity accounts for 70.36 % of independent deviance vs. 5.16 % for native species richness (bars ± 95 % bootstrap CIs)."
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Hierarchical partitioning bar chart">
        {[0, 10, 20, 30, 40, 50].map((t) => (
          <g key={t}>
            <line x1={x(t)} x2={x(t)} y1={M.t} y2={H - M.b} stroke="#eef2f4" />
            <text x={x(t)} y={H - 8} textAnchor="middle" fontSize={11} fill="#64748b">
              {t}%
            </text>
          </g>
        ))}
        {rows.map((r, i) => {
          const yy = M.t + i * rowH;
          const c = GROUP_COLOR[r.group];
          return (
            <g
              key={r.variable}
              tabIndex={0}
              onFocus={() => setHover(`${r.variable}: ${r.effect}% [${r.ciLow}; ${r.ciHigh}]`)}
              onMouseEnter={() => setHover(`${r.variable}: ${r.effect}% [95% CI ${r.ciLow}; ${r.ciHigh}]`)}
              onMouseLeave={() => setHover(null)}
            >
              <text x={M.l - 8} y={yy + rowH / 2 + 4} textAnchor="end" fontSize={12} fill="#334155" fontWeight={r.group === 'Native richness' ? 700 : 400}>
                {r.variable}
              </text>
              <rect x={x(0)} y={yy + 6} width={x(r.effect) - x(0)} height={rowH - 12} rx={3} fill={c} opacity={0.85} />
              <line x1={x(r.ciLow)} x2={x(r.ciHigh)} y1={yy + rowH / 2} y2={yy + rowH / 2} stroke="#0a2f39" strokeWidth={1.4} />
              <text x={x(r.ciHigh) + 6} y={yy + rowH / 2 + 4} fontSize={11} fill="#475569" fontFamily="JetBrains Mono, monospace">
                {r.effect.toFixed(1)}
              </text>
            </g>
          );
        })}
      </svg>
      <Readout text={hover} />
    </ChartFrame>
  );
}

function CorrelationChart() {
  const rows = evidence.leprieur2008.correlations;
  const [hover, setHover] = useState<string | null>(null);
  const W = 560;
  const rowH = 30;
  const M = { l: 215, r: 28, t: 8, b: 26 };
  const H = M.t + M.b + rows.length * rowH;
  const x = scaleLinear().domain([-0.2, 0.6]).range([M.l, W - M.r]);
  return (
    <ChartFrame
      title="Residual Spearman correlations (Table 1)"
      sourceId="lep-e1"
      caption="Filled circles = significant (p < 0.006, Bonferroni). Biotic resistance test: rs = −0.034 (p = 0.400, NS)."
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Spearman correlation lollipop chart">
        {[-0.2, 0, 0.2, 0.4, 0.6].map((t) => (
          <g key={t}>
            <line x1={x(t)} x2={x(t)} y1={M.t} y2={H - M.b} stroke={t === 0 ? '#94a3b8' : '#eef2f4'} />
            <text x={x(t)} y={H - 8} textAnchor="middle" fontSize={11} fill="#64748b">
              {t}
            </text>
          </g>
        ))}
        {rows.map((r, i) => {
          const yy = M.t + i * rowH + rowH / 2;
          const c = GROUP_COLOR[r.hypothesis];
          const focus = r.hypothesis === 'Biotic resistance';
          return (
            <g
              key={r.hypothesis + r.variable}
              tabIndex={0}
              onFocus={() => setHover(`${r.hypothesis} · ${r.variable}: rs = ${r.rs}, p = ${r.p}`)}
              onMouseEnter={() => setHover(`${r.hypothesis} · ${r.variable}: rs = ${r.rs}, p = ${r.p}`)}
              onMouseLeave={() => setHover(null)}
            >
              {focus && <rect x={4} y={yy - rowH / 2 + 2} width={W - 8} height={rowH - 4} rx={6} fill="#fff1f2" />}
              <text x={M.l - 8} y={yy + 4} textAnchor="end" fontSize={11.5} fill="#334155" fontWeight={focus ? 700 : 400}>
                <tspan fill={c} fontWeight={600}>
                  {r.hypothesis.split(' ')[0]}
                  {r.hypothesis.includes(' ') ? ` ${r.hypothesis.split(' ')[1][0]}.` : ''}
                </tspan>{' '}
                · {r.variable}
              </text>
              <line x1={x(0)} x2={x(r.rs)} y1={yy} y2={yy} stroke={c} strokeWidth={2} />
              <circle cx={x(r.rs)} cy={yy} r={5.5} fill={r.significant ? c : '#fff'} stroke={c} strokeWidth={2} />
            </g>
          );
        })}
      </svg>
      <Readout text={hover} />
    </ChartFrame>
  );
}

// ------------------------------------------------------------------ 2. Gu et al. 2014 (Row 71)

function GuFieldChart() {
  const [mode, setMode] = useState<'ratio' | 'catch'>('ratio');
  const [hover, setHover] = useState<string | null>(null);
  const sites = evidence.gu2014.sites;
  const W = 560;
  const H = 290;
  const M = { l: 56, r: 24, t: 20, b: 46 };

  const meanX = sites.reduce((a, s) => a + s.speciesRichness, 0) / sites.length;
  const meanY = sites.reduce((a, s) => a + s.lnWeightRatio, 0) / sites.length;
  const slope =
    sites.reduce((a, s) => a + (s.speciesRichness - meanX) * (s.lnWeightRatio - meanY), 0) /
    sites.reduce((a, s) => a + (s.speciesRichness - meanX) ** 2, 0);
  const intercept = meanY - slope * meanX;

  const xScatter = scaleLinear().domain([20, 64]).range([M.l, W - M.r]);
  const yScatter = scaleLinear().domain([-5, 0]).range([H - M.b, M.t]);

  const xBand = scaleBand<string>().domain(sites.map((s) => s.site)).range([M.l, W - M.r]).padding(0.28);
  const yCatch = scaleLinear().domain([0, 350]).range([H - M.b, M.t]);

  return (
    <ChartFrame
      title="Exp. 1 — Field surveys across 5 South China river sites"
      sourceId="gu-e1"
      controls={
        <Segmented<'ratio' | 'catch'>
          label="Field survey chart view"
          value={mode}
          onChange={setMode}
          options={[
            { value: 'ratio', label: 'Fig. 3 · ln(Weight ratio) vs. richness' },
            { value: 'catch', label: 'Fig. 2 · Total vs. tilapia catch (kg)' },
          ]}
        />
      }
      caption="5 river sites (16 surveys): F = 254.8, P = 0.001, R² = 0.988 across sites; R² = 0.798 across all 16 surveys."
    >
      {mode === 'ratio' ? (
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Gu 2014 Figure 3 scatter plot">
          {[-5, -4, -3, -2, -1, 0].map((t) => (
            <g key={t}>
              <line x1={M.l} x2={W - M.r} y1={yScatter(t)} y2={yScatter(t)} stroke="#eef2f4" />
              <text x={M.l - 8} y={yScatter(t) + 4} textAnchor="end" fontSize={11} fill="#64748b">
                {t}
              </text>
            </g>
          ))}
          {[20, 30, 40, 50, 60].map((t) => (
            <g key={t}>
              <line x1={xScatter(t)} x2={xScatter(t)} y1={M.t} y2={H - M.b} stroke="#eef2f4" />
              <text x={xScatter(t)} y={H - M.b + 16} textAnchor="middle" fontSize={11} fill="#64748b">
                {t}
              </text>
            </g>
          ))}
          <line
            x1={xScatter(22)}
            y1={yScatter(intercept + slope * 22)}
            x2={xScatter(62)}
            y2={yScatter(intercept + slope * 62)}
            stroke="#047857"
            strokeWidth={2}
            strokeDasharray="6 4"
          />
          {sites.map((s) => {
            const leftLabel = s.site === 'Shaoguan' || s.site === 'Zhaoqing';
            const dx = leftLabel ? -11 : 11;
            const dy = s.site === 'Zhaoqing' ? 16 : s.site === 'Shaoguan' ? 4 : -5;
            return (
              <g
                key={s.site}
                tabIndex={0}
                onFocus={() =>
                  setHover(`${s.site} (${s.speciesRichness} spp.): tilapia ${s.tilapiaCatchKg}/${s.totalCatchKg} kg (${(s.weightRatio * 100).toFixed(1)}%)`)
                }
                onMouseEnter={() =>
                  setHover(`${s.site} (${s.speciesRichness} spp.): tilapia ${s.tilapiaCatchKg}/${s.totalCatchKg} kg (${(s.weightRatio * 100).toFixed(1)}%)`)
                }
                onMouseLeave={() => setHover(null)}
              >
                <circle cx={xScatter(s.speciesRichness)} cy={yScatter(s.lnWeightRatio)} r={6.5} fill="#047857" stroke="#fff" strokeWidth={2} />
                <text
                  x={xScatter(s.speciesRichness) + dx}
                  y={yScatter(s.lnWeightRatio) + dy}
                  textAnchor={leftLabel ? 'end' : 'start'}
                  fontSize={11}
                  fontWeight={600}
                  fill="#0a2f39"
                >
                  {s.site} ({s.speciesRichness})
                </text>
              </g>
            );
          })}
          <text x={(M.l + W - M.r) / 2} y={H - 6} textAnchor="middle" fontSize={11.5} fill="#334155">
            Fish species richness at each river site
          </text>
          <text x={15} y={(M.t + H - M.b) / 2} transform={`rotate(-90 15 ${(M.t + H - M.b) / 2})`} textAnchor="middle" fontSize={11.5} fill="#334155">
            ln (Tilapia weight ratio)
          </text>
        </svg>
      ) : (
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Gu 2014 Figure 2 catch comparison">
          {[0, 100, 200, 300].map((t) => (
            <g key={t}>
              <line x1={M.l} x2={W - M.r} y1={yCatch(t)} y2={yCatch(t)} stroke="#eef2f4" />
              <text x={M.l - 8} y={yCatch(t) + 4} textAnchor="end" fontSize={11} fill="#64748b">
                {t}
              </text>
            </g>
          ))}
          {sites.map((s) => {
            const bx = xBand(s.site)!;
            const bw = xBand.bandwidth();
            const w = bw / 2 - 2;
            const label = `${s.site} (${s.speciesRichness} spp.): total ${s.totalCatchKg} kg · tilapia ${s.tilapiaCatchKg} kg`;
            return (
              <g key={s.site} tabIndex={0} onFocus={() => setHover(label)} onMouseEnter={() => setHover(label)} onMouseLeave={() => setHover(null)}>
                <rect x={bx} y={yCatch(s.totalCatchKg)} width={w} height={yCatch(0) - yCatch(s.totalCatchKg)} rx={3} fill="#94a3b8" />
                <rect x={bx + w + 4} y={yCatch(s.tilapiaCatchKg)} width={w} height={Math.max(2, yCatch(0) - yCatch(s.tilapiaCatchKg))} rx={3} fill="#be123c" />
                <text x={bx + bw / 2} y={H - M.b + 16} textAnchor="middle" fontSize={11.5} fontWeight={600} fill="#334155">
                  {s.site}
                </text>
                <text x={bx + bw / 2} y={H - M.b + 30} textAnchor="middle" fontSize={10} fill="#64748b">
                  {s.speciesRichness} spp.
                </text>
              </g>
            );
          })}
          <text x={15} y={(M.t + H - M.b) / 2} transform={`rotate(-90 15 ${(M.t + H - M.b) / 2})`} textAnchor="middle" fontSize={11.5} fill="#334155">
            Mean catch (kg)
          </text>
        </svg>
      )}
      <Readout text={hover} />
    </ChartFrame>
  );
}

function GuMesocosmChart() {
  const [nativeCount, setNativeCount] = useState(4);
  const rows = evidence.gu2014.mesocosmGrowth;
  const active = rows[nativeCount];
  const dropPct = Math.round(((rows[0].meanGrowth - active.meanGrowth) / rows[0].meanGrowth) * 100);

  const W = 560;
  const H = 265;
  const M = { l: 50, r: 20, t: 30, b: 48 };
  const x = scaleBand<string>().domain(rows.map((r) => `${r.speciesRichness} sp${r.speciesRichness > 1 ? 'p.' : '.'}`)).range([M.l, W - M.r]).padding(0.32);
  const y = scaleLinear().domain([0, 2.5]).range([H - M.b, M.t]);

  return (
    <ChartFrame
      title="Exp. 2 — Interactive richness slider (Fig. 6)"
      sourceId="gu-e3"
      controls={
        <div className="rounded-xl bg-emerald-50/80 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <label htmlFor="gu-slider" className="inline-flex items-center gap-1.5 font-semibold text-emerald-950">
              <SlidersHorizontal className="h-3.5 w-3.5" /> Native carp species: <span className="font-mono">{nativeCount}</span>
            </label>
            <span className="font-mono font-bold text-emerald-800">
              {dropPct === 0 ? 'Baseline (tilapia only)' : `−${dropPct}% growth vs. control`}
            </span>
          </div>
          <input
            id="gu-slider"
            type="range"
            min={0}
            max={4}
            step={1}
            value={nativeCount}
            onChange={(e) => setNativeCount(Number(e.target.value))}
            className="mt-2 w-full accent-emerald-700 cursor-pointer"
          />
          <p className="mt-1 text-[11px] text-emerald-900/80">{active.composition} · Mean ± SD: {active.meanGrowth.toFixed(2)} ± {active.sd.toFixed(2)}</p>
        </div>
      }
      caption="ANOVA F(4, 16) = 25.56, P < 0.001 · Linear regression R² = 0.673. Click any bar or drag the slider."
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Gu 2014 Figure 6 Nile tilapia growth bar chart">
        {[0, 0.5, 1.0, 1.5, 2.0].map((t) => (
          <g key={t}>
            <line x1={M.l} x2={W - M.r} y1={y(t)} y2={y(t)} stroke="#eef2f4" />
            <text x={M.l - 8} y={y(t) + 4} textAnchor="end" fontSize={11} fill="#64748b">
              {t.toFixed(1)}
            </text>
          </g>
        ))}
        {rows.map((r) => {
          const key = `${r.speciesRichness} sp${r.speciesRichness > 1 ? 'p.' : '.'}`;
          const bx = x(key)!;
          const bw = x.bandwidth();
          const isSelected = r.nativeSpecies === nativeCount;
          return (
            <g key={key} className="cursor-pointer" tabIndex={0} onClick={() => setNativeCount(r.nativeSpecies)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setNativeCount(r.nativeSpecies)}>
              <rect
                x={bx}
                y={y(r.meanGrowth)}
                width={bw}
                height={y(0) - y(r.meanGrowth)}
                rx={5}
                fill={isSelected ? '#047857' : r.nativeSpecies === 0 ? '#cbd5e1' : '#86c5a9'}
                stroke={isSelected ? '#0a2f39' : 'none'}
                strokeWidth={isSelected ? 1.8 : 0}
              />
              <line x1={bx + bw / 2} x2={bx + bw / 2} y1={y(Math.max(0, r.meanGrowth - r.sd))} y2={y(r.meanGrowth + r.sd)} stroke="#0a2f39" strokeWidth={1.4} />
              <line x1={bx + bw / 2 - 6} x2={bx + bw / 2 + 6} y1={y(r.meanGrowth + r.sd)} y2={y(r.meanGrowth + r.sd)} stroke="#0a2f39" strokeWidth={1.4} />
              <text x={bx + bw / 2} y={y(r.meanGrowth + r.sd) - 10} textAnchor="middle" fontSize={11} fontWeight={isSelected ? 700 : 500} fill="#0a2f39" fontFamily="JetBrains Mono, monospace">
                {r.meanGrowth.toFixed(2)}
              </text>
              <text x={bx + bw / 2} y={H - M.b + 16} textAnchor="middle" fontSize={11.5} fontWeight={isSelected ? 700 : 500} fill="#334155">
                {key}
              </text>
              <text x={bx + bw / 2} y={H - M.b + 30} textAnchor="middle" fontSize={10} fill="#64748b">
                +{r.nativeSpecies} native
              </text>
            </g>
          );
        })}
        <text x={14} y={(M.t + H - M.b) / 2} transform={`rotate(-90 14 ${(M.t + H - M.b) / 2})`} textAnchor="middle" fontSize={11.5} fill="#334155">
          Relative growth (g g⁻¹)
        </text>
      </svg>
    </ChartFrame>
  );
}

// ------------------------------------------------------------------ 3. Sperfeld et al. 2010 (Row 144)

const NUTRIENT_LEVELS = [10, 20, 40, 80, 160, 320, 640];

function SperfeldProductivitySlider() {
  const [idx, setIdx] = useState(2); // default 40 ug P L-1 (C. raciborskii peak)
  const pVal = NUTRIENT_LEVELS[idx];
  const herbLevel = idx <= 1 ? 'Very low (rotifers go extinct)' : idx === 2 ? 'Low grazing' : idx <= 4 ? 'Intermediate grazing' : 'Intense grazing';
  const cyPeak = idx === 2;
  const crPeak = idx === 3 || idx === 4;

  // Qualitative relative height along the published unimodal regressions (Fig. 2b & Table 2)
  const cyScore = Math.max(8, Math.round(100 - Math.abs(idx - 2) * 28));
  const crScore = Math.max(8, Math.round(100 - Math.abs(idx - 3.5) * 26));

  return (
    <ChartFrame
      title="Productivity gradient explorer (Fig. 2b & Table 2)"
      sourceId="spe-e3"
      controls={
        <div className="rounded-xl bg-amber-50/80 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <label htmlFor="p-slider" className="inline-flex items-center gap-1.5 font-semibold text-amber-950">
              <SlidersHorizontal className="h-3.5 w-3.5" /> Nutrient supply: <span className="font-mono">{pVal} µg P L⁻¹</span>
            </label>
            <span className="font-mono text-amber-900">{herbLevel}</span>
          </div>
          <input
            id="p-slider"
            type="range"
            min={0}
            max={NUTRIENT_LEVELS.length - 1}
            step={1}
            value={idx}
            onChange={(e) => setIdx(Number(e.target.value))}
            className="mt-2 w-full accent-amber-700 cursor-pointer"
          />
          <div className="mt-1 flex justify-between font-mono text-[10px] text-amber-900/70">
            {NUTRIENT_LEVELS.map((n) => (
              <span key={n}>{n}</span>
            ))}
          </div>
        </div>
      }
      caption="Both invaders show unimodal responses (quadratic r² = 0.66 & 0.54; herbivory vs. nutrients r = 0.96), peaking at different nutrient levels."
    >
      <div className="space-y-3 pt-1">
        <div>
          <div className="flex items-center justify-between text-xs">
            <span className="font-serif font-semibold italic text-slate-800">Cylindrospermopsis raciborskii</span>
            <span className={`font-mono ${cyPeak ? 'font-bold text-emerald-700' : 'text-slate-500'}`}>
              {cyPeak ? '★ Peak invasibility (40 µg P L⁻¹)' : idx >= 5 ? 'Suppressed by intense grazing' : 'Sub-optimal'}
            </span>
          </div>
          <div className="mt-1 h-3 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-river-700 transition-all duration-300" style={{ width: `${cyScore}%` }} />
          </div>
        </div>
        <div>
          <div className="flex items-center justify-between text-xs">
            <span className="font-serif font-semibold italic text-slate-800">Cryptomonas sp.</span>
            <span className={`font-mono ${crPeak ? 'font-bold text-emerald-700' : 'text-slate-500'}`}>
              {crPeak ? '★ Peak invasibility (80–160 µg P L⁻¹)' : idx <= 1 ? 'Outcompeted at low P' : 'Suppressed at high grazing'}
            </span>
          </div>
          <div className="mt-1 h-3 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-amber-600 transition-all duration-300" style={{ width: `${crScore}%` }} />
          </div>
        </div>
      </div>
    </ChartFrame>
  );
}

function SperfeldVarianceChart() {
  const [hover, setHover] = useState<string | null>(null);
  const bars = [
    { label: 'Richness S → Cryptomonas (NS)', r2: 0.005, p: 'P = 0.89', kind: 'diversity', text: '<0.01' },
    { label: 'Richness S → C. raciborskii (NS)', r2: 0.06, p: 'P = 0.18', kind: 'diversity', text: '0.06' },
    { label: "Shannon H' → C. raciborskii (NS)", r2: 0.03, p: 'P = 0.39', kind: 'diversity', text: '0.03' },
    { label: "Shannon H' → Cryptomonas (full model)", r2: 0.06, p: 'P = 0.035', kind: 'diversity', text: '0.06' },
    { label: 'Herbivore density → Cryptomonas', r2: 0.31, p: 'P < 0.001 (+)', kind: 'trophic', text: '0.31' },
    { label: 'Resident C. reinhardtii → Cryptomonas', r2: 0.31, p: 'P < 0.001 (−)', kind: 'trait', text: '0.31' },
  ];
  const COLOR: Record<string, string> = { diversity: '#94a3b8', trophic: '#b45309', trait: '#0f4c5c' };
  const W = 620;
  const rowH = 32;
  const M = { l: 256, r: 64, t: 8, b: 26 };
  const H = M.t + M.b + bars.length * rowH;
  const x = scaleLinear().domain([0, 0.4]).range([M.l, W - M.r]);

  return (
    <ChartFrame
      title="Diversity experiment: explained variance (r²)"
      sourceId="spe-e2"
      caption="Species richness S is non-significant; herbivory (0.31) + resident C. reinhardtii (0.31) drive 68 % total variance for Cryptomonas."
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Sperfeld 2010 variance explained bar chart">
        {[0, 0.1, 0.2, 0.3, 0.4].map((t) => (
          <g key={t}>
            <line x1={x(t)} x2={x(t)} y1={M.t} y2={H - M.b} stroke="#eef2f4" />
            <text x={x(t)} y={H - 8} textAnchor="middle" fontSize={11} fill="#64748b">
              {Math.round(t * 100)}%
            </text>
          </g>
        ))}
        {bars.map((b, i) => {
          const yy = M.t + i * rowH;
          return (
            <g
              key={b.label}
              tabIndex={0}
              onFocus={() => setHover(`${b.label}: r² = ${b.text} (${b.p})`)}
              onMouseEnter={() => setHover(`${b.label}: r² = ${b.text} (${b.p})`)}
              onMouseLeave={() => setHover(null)}
            >
              <text x={M.l - 8} y={yy + rowH / 2 + 4} textAnchor="end" fontSize={11.5} fill="#334155" fontWeight={b.kind !== 'diversity' ? 600 : 400}>
                {b.label}
              </text>
              <rect x={x(0)} y={yy + 6} width={Math.max(3, x(b.r2) - x(0))} height={rowH - 12} rx={4} fill={COLOR[b.kind]} />
              <text x={x(b.r2) + 7} y={yy + rowH / 2 + 4} fontSize={11} fill="#475569" fontFamily="JetBrains Mono, monospace">
                r²={b.text}
              </text>
            </g>
          );
        })}
      </svg>
      <Readout text={hover} />
    </ChartFrame>
  );
}

type HerbRegime = 'without' | 'low' | 'high';

function SperfeldRegimeExplorer() {
  const [regime, setRegime] = useState<HerbRegime>('high');
  const [showTable, setShowTable] = useState(false);
  const [regTab, setRegTab] = useState<'Productivity' | 'Diversity'>('Productivity');

  const regimeOutcome: Record<
    HerbRegime,
    { cy: { status: string; tone: string; note: string }; cr: { status: string; tone: string; note: string } }
  > = {
    without: {
      cy: { status: 'Strong invasion (+)', tone: 'bg-emerald-50 border-emerald-200 text-emerald-900', note: 'Outcompetes residents for nutrients regardless of species composition.' },
      cr: { status: 'Extinct (−)', tone: 'bg-rose-50 border-rose-200 text-rose-900', note: 'Weak nutrient competitor; consistently fails without grazing relief.' },
    },
    low: {
      cy: { status: 'Strong invasion (+)', tone: 'bg-emerald-50 border-emerald-200 text-emerald-900', note: 'Inedible A. gracilis colonies starve rotifers, indirectly facilitating invasion.' },
      cr: { status: 'Mostly failed (−)', tone: 'bg-rose-50 border-rose-200 text-rose-900', note: 'Suppressed by nutrient competition once herbivory collapses.' },
    },
    high: {
      cy: { status: 'Never detected (−)', tone: 'bg-rose-50 border-rose-200 text-rose-900', note: 'Slow growth cannot offset dense rotifer grazing; completely repelled.' },
      cr: { status: 'Invaded (+)', tone: 'bg-emerald-50 border-emerald-200 text-emerald-900', note: 'Fast growth exploits recycled nutrients (curbed only by resident C. reinhardtii).' },
    },
  };

  const cur = regimeOutcome[regime];
  const regRows = evidence.sperfeld2010.regressions.filter((r) => r.experiment === regTab);

  return (
    <div className="space-y-5">
      <ChartFrame
        title="Herbivory × invader traits flip outcomes (Figs 4, 6 & 7)"
        sourceId="spe-e4"
        controls={
          <Segmented<HerbRegime>
            label="Herbivory regime"
            value={regime}
            onChange={setRegime}
            options={[
              { value: 'without', label: 'Without herbivory' },
              { value: 'low', label: 'Low (A. gracilis present)' },
              { value: 'high', label: 'High (no A. gracilis)' },
            ]}
          />
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className={`rounded-xl border p-4 transition ${cur.cy.tone}`}>
            <div className="flex items-center justify-between gap-2">
              <p className="font-serif text-base font-semibold italic">C. raciborskii</p>
              <span className="rounded-full bg-white/85 px-2.5 py-0.5 font-mono text-xs font-bold">{cur.cy.status}</span>
            </div>
            <p className="mt-2 text-sm leading-snug">{cur.cy.note}</p>
          </div>
          <div className={`rounded-xl border p-4 transition ${cur.cr.tone}`}>
            <div className="flex items-center justify-between gap-2">
              <p className="font-serif text-base font-semibold italic">Cryptomonas sp.</p>
              <span className="rounded-full bg-white/85 px-2.5 py-0.5 font-mono text-xs font-bold">{cur.cr.status}</span>
            </div>
            <p className="mt-2 text-sm leading-snug">{cur.cr.note}</p>
          </div>
        </div>
        <div className="mt-3 flex justify-end">
          <button
            type="button"
            onClick={() => setShowTable((v) => !v)}
            className="text-xs font-semibold text-river-700 hover:underline cursor-pointer"
          >
            {showTable ? 'Hide full Table 2 regressions' : 'Show full Table 2 regressions (13 models)'}
          </button>
        </div>
      </ChartFrame>

      {showTable && (
        <ChartFrame
          title="Table 2 — All regression models (p. 1002)"
          sourceId="spe-e2"
          controls={
            <Segmented<'Productivity' | 'Diversity'>
              label="Table 2 section"
              value={regTab}
              onChange={setRegTab}
              options={[
                { value: 'Productivity', label: 'Productivity (n = 21)' },
                { value: 'Diversity', label: 'Diversity (n = 30)' },
              ]}
            />
          }
        >
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="px-3 py-2 font-semibold">Model</th>
                  <th className="px-3 py-2 font-semibold">Dependent</th>
                  <th className="px-3 py-2 font-semibold">Independent</th>
                  <th className="px-3 py-2 font-semibold">Coeff ± SE</th>
                  <th className="px-3 py-2 font-semibold">P</th>
                  <th className="px-3 py-2 font-semibold">r²</th>
                </tr>
              </thead>
              <tbody>
                {regRows.map((r, i) => (
                  <tr key={i} className="border-b border-slate-100 last:border-0">
                    <td className="px-3 py-2 text-slate-500">{r.model}</td>
                    <td className="px-3 py-2 font-medium text-slate-800">{r.dependent}</td>
                    <td className="px-3 py-2 text-slate-700">{r.independent}</td>
                    <td className="px-3 py-2 font-mono text-slate-700">{r.coeff}</td>
                    <td className="px-3 py-2 font-mono text-slate-700">{r.p}</td>
                    <td className="px-3 py-2 font-mono font-semibold text-river-900">{r.r2.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ChartFrame>
      )}
    </div>
  );
}

// ------------------------------------------------------------------ main explorer

export function EvidenceCharts({ initialStudy }: { initialStudy?: StudyId }) {
  const [view, setView] = useState<StudyId>(initialStudy ?? 'leprieur2008');

  useEffect(() => {
    if (initialStudy) setView(initialStudy);
  }, [initialStudy]);

  const study = studyById(view);

  return (
    <div>
      <SectionHeader eyebrow="Empirical Evidence" title="Interactive data explorer">
        Inspect published numbers and drag sliders to see how scale, richness, nutrients, and herbivory shape resistance.
      </SectionHeader>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Segmented<StudyId>
          label="Study"
          value={view}
          onChange={setView}
          options={[
            { value: 'leprieur2008', label: '#95 · Leprieur 2008' },
            { value: 'gu2014', label: '#71 · Gu 2014' },
            { value: 'sperfeld2010', label: '#144 · Sperfeld 2010' },
          ]}
        />
        <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 shadow-xs">
          <img src={STUDY_IMG[view]} alt="" className="h-7 w-11 rounded object-cover" />
          <StudyDot color={study.color} size={8} />
          <VerdictPill verdict={study.verdict} label={study.verdictLabel} />
        </div>
      </div>

      {view === 'leprieur2008' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="lg:col-span-2">
            <BasinMap />
          </div>
          <PartitionChart />
          <CorrelationChart />
        </div>
      )}

      {view === 'gu2014' && (
        <div className="space-y-5">
          <div className="grid gap-5 lg:grid-cols-2">
            <GuFieldChart />
            <GuMesocosmChart />
          </div>
          <Card className="grid gap-4 p-4 sm:grid-cols-3">
            {evidence.gu2014.fieldRegressions.map((r) => (
              <div key={r.label} className="rounded-lg bg-emerald-50/70 p-3">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-medium text-emerald-950">{r.label}</p>
                  <SourceBadge id={r.sourceId} compact />
                </div>
                <p className="mt-1.5 font-mono text-base font-bold text-emerald-800">
                  R² = {r.r2.toFixed(3)} <span className="text-xs font-normal text-emerald-900/80">· F = {r.f}, P = {r.p}</span>
                </p>
              </div>
            ))}
          </Card>
        </div>
      )}

      {view === 'sperfeld2010' && (
        <div className="space-y-5">
          <div className="grid gap-5 lg:grid-cols-2">
            <SperfeldVarianceChart />
            <SperfeldProductivitySlider />
          </div>
          <SperfeldRegimeExplorer />
        </div>
      )}
    </div>
  );
}
