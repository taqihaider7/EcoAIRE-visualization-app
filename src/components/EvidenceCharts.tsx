import { useEffect, useState, type ReactNode } from 'react';
import { scaleBand, scaleLinear } from 'd3-scale';
import { evidence, studyById, supplementary } from '../data/studies';
import type { StudyId } from '../types/schema';
import { Card, SectionHeader, Segmented, SourceBadge, StudyDot, VerdictPill } from './ui';

function ChartFrame({
  title,
  sourceId,
  caption,
  children,
  controls,
}: {
  title: string;
  sourceId: string;
  caption: ReactNode;
  children: ReactNode;
  controls?: ReactNode;
}) {
  return (
    <Card className="flex flex-col p-5">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
        <h4 className="font-serif text-lg font-semibold text-river-900">{title}</h4>
        <SourceBadge id={sourceId} compact />
      </div>
      {controls && <div className="mb-3">{controls}</div>}
      <div className="flex-1">{children}</div>
      <p className="mt-3 text-[13px] leading-relaxed text-slate-500">{caption}</p>
    </Card>
  );
}

function Readout({ text }: { text: string | null }) {
  return (
    <div className="mt-1 min-h-[22px] font-mono text-xs text-slate-600" aria-live="polite">
      {text ?? <span className="text-slate-400">Hover or focus any mark to inspect exact values.</span>}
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
  1: { color: '#7fb8c4', label: '0–5 % non-native' },
  2: { color: '#e0a43a', label: '5–25 %' },
  3: { color: '#be123c', label: '25–95 % (hotspot)' },
  0: { color: '#94a3b8', label: 'unclassified' },
};

function BasinMap() {
  const [levels, setLevels] = useState<number[]>([1, 2, 3]);
  const [hover, setHover] = useState<string | null>(null);
  const W = 720;
  const H = 315;
  const x = scaleLinear().domain([-180, 180]).range([0, W]);
  const y = scaleLinear().domain([75, -57]).range([0, H]);
  const basins = supplementary.leprieur2008.basins;
  const counts = supplementary.leprieur2008.levelCounts;
  const levelKey: Record<number, string> = { 0: 'unclassified', 1: '0–5 %', 2: '5–25 %', 3: '25–95 %' };

  return (
    <ChartFrame
      title="Global distribution of fish invasions across 1,055 river basins"
      sourceId="lep-d1"
      caption={
        <>
          Each dot is a river mouth from Dataset S1, coloured by non-native species share (Fig. 1A). Invasion hotspots (red) cluster in
          economically developed basins. Dataset S1 counts ({Object.entries(counts).map(([k, v]) => `${k}: ${v}`).join(', ')}) differ slightly
          from the Fig. 2 caption (544 / 240 / 271).
        </>
      }
      controls={
        <div className="flex flex-wrap gap-2">
          {[1, 2, 3].map((l) => {
            const on = levels.includes(l);
            return (
              <button
                key={l}
                type="button"
                aria-pressed={on}
                onClick={() => setLevels((c) => (on ? c.filter((v) => v !== l) : [...c, l]))}
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium cursor-pointer ${
                  on ? 'border-slate-300 bg-white text-slate-800' : 'border-dashed border-slate-300 text-slate-400'
                }`}
              >
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: on ? LEVEL_STYLE[l].color : '#cbd5e1' }} />
                {LEVEL_STYLE[l].label} <span className="font-mono text-slate-500">n={counts[levelKey[l]]}</span>
              </button>
            );
          })}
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
          .map((b) => (
            <circle
              key={b[3] + b[0]}
              cx={x(b[0])}
              cy={y(b[1])}
              r={b[2] === 3 ? 3.4 : 2.5}
              fill={LEVEL_STYLE[b[2]].color}
              fillOpacity={0.85}
              stroke="#fff"
              strokeWidth={0.4}
              onMouseEnter={() => setHover(`${b[3]} · ${LEVEL_STYLE[b[2]].label} · ${b[1].toFixed(1)}°, ${b[0].toFixed(1)}°`)}
              onMouseLeave={() => setHover(null)}
            >
              <title>{`${b[3]} — ${LEVEL_STYLE[b[2]].label}`}</title>
            </circle>
          ))}
      </svg>
      <Readout text={hover} />
    </ChartFrame>
  );
}

function PartitionChart() {
  const rows = evidence.leprieur2008.partitioning;
  const [hover, setHover] = useState<string | null>(null);
  const W = 560;
  const rowH = 30;
  const M = { l: 170, r: 40, t: 8, b: 28 };
  const H = M.t + M.b + rows.length * rowH;
  const x = scaleLinear().domain([0, 50]).range([M.l, W - M.r]);
  const human = rows.filter((r) => r.group === 'Human activity').reduce((a, r) => a + r.effect, 0);
  return (
    <ChartFrame
      title="Hierarchical partitioning: independent effects (%)"
      sourceId="lep-e2"
      caption={
        <>
          Independent effect (% of total independent contribution, n = 597) with 95 % bootstrap CIs (Table 2). The three human variables sum to{' '}
          <strong>{human.toFixed(2)} %</strong>; native species richness explains only 5.16 %.
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Hierarchical partitioning bar chart">
        {[0, 10, 20, 30, 40, 50].map((t) => (
          <g key={t}>
            <line x1={x(t)} x2={x(t)} y1={M.t} y2={H - M.b} stroke="#eef2f4" />
            <text x={x(t)} y={H - 10} textAnchor="middle" fontSize={11} fill="#64748b">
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
              onMouseEnter={() => setHover(`${r.variable}: ${r.effect}% [95% CI ${r.ciLow}; ${r.ciHigh}] · ${r.group}`)}
              onMouseLeave={() => setHover(null)}
            >
              <text x={M.l - 8} y={yy + rowH / 2 + 4} textAnchor="end" fontSize={12} fill="#334155" fontWeight={r.group === 'Native richness' ? 700 : 400}>
                {r.variable}
              </text>
              <rect x={x(0)} y={yy + 6} width={x(r.effect) - x(0)} height={rowH - 12} rx={3} fill={c} opacity={0.85} />
              <line x1={x(r.ciLow)} x2={x(r.ciHigh)} y1={yy + rowH / 2} y2={yy + rowH / 2} stroke="#0a2f39" strokeWidth={1.4} />
              <line x1={x(r.ciLow)} x2={x(r.ciLow)} y1={yy + rowH / 2 - 4} y2={yy + rowH / 2 + 4} stroke="#0a2f39" />
              <line x1={x(r.ciHigh)} x2={x(r.ciHigh)} y1={yy + rowH / 2 - 4} y2={yy + rowH / 2 + 4} stroke="#0a2f39" />
              <text x={x(r.ciHigh) + 6} y={yy + rowH / 2 + 4} fontSize={11} fill="#475569" fontFamily="JetBrains Mono, monospace">
                {r.effect.toFixed(1)}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="mt-1 flex flex-wrap gap-3 text-xs text-slate-600">
        {['Human activity', 'Environment (biotic acceptance)', 'Native richness'].map((g) => (
          <span key={g} className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ background: GROUP_COLOR[g] }} />
            {g}
          </span>
        ))}
      </div>
      <Readout text={hover} />
    </ChartFrame>
  );
}

function CorrelationChart() {
  const rows = evidence.leprieur2008.correlations;
  const [hover, setHover] = useState<string | null>(null);
  const W = 560;
  const rowH = 30;
  const M = { l: 220, r: 30, t: 8, b: 28 };
  const H = M.t + M.b + rows.length * rowH;
  const x = scaleLinear().domain([-0.2, 0.6]).range([M.l, W - M.r]);
  return (
    <ChartFrame
      title="Residual Spearman rank correlations (Table 1)"
      sourceId="lep-e1"
      caption={
        <>
          Spearman rs between Poisson GLM residuals of non-native richness and each variable (n = 597; filled = p &lt; 0.006 after Bonferroni).
          Biotic resistance predicts a negative native-richness effect; observed rs = −0.034 (p = 0.400) is not significant.
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Spearman correlation lollipop chart">
        {[-0.2, 0, 0.2, 0.4, 0.6].map((t) => (
          <g key={t}>
            <line x1={x(t)} x2={x(t)} y1={M.t} y2={H - M.b} stroke={t === 0 ? '#94a3b8' : '#eef2f4'} />
            <text x={x(t)} y={H - 10} textAnchor="middle" fontSize={11} fill="#64748b">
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
  const H = 295;
  const M = { l: 56, r: 24, t: 22, b: 48 };

  // Simple OLS fit for Fig. 3 scatter line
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
      title="Experiment 1 — Field surveys across 5 South China river sites"
      sourceId="gu-e1"
      controls={
        <Segmented<'ratio' | 'catch'>
          label="Field survey chart view"
          value={mode}
          onChange={setMode}
          options={[
            { value: 'ratio', label: 'Fig. 3 · ln(Tilapia weight ratio) vs. richness' },
            { value: 'catch', label: 'Fig. 2 · Mean total vs. tilapia catch (kg)' },
          ]}
        />
      }
      caption={
        <>
          {evidence.gu2014.siteNote} Linear regression across the 5 sites: <strong>F = 254.8, P = 0.001, R² = 0.988</strong>.
        </>
      }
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
                  setHover(`${s.site} (${s.river}): ${s.speciesRichness} spp. · tilapia ${s.tilapiaCatchKg}/${s.totalCatchKg} kg (${(s.weightRatio * 100).toFixed(1)}%, ln R = ${s.lnWeightRatio.toFixed(2)})`)
                }
                onMouseEnter={() =>
                  setHover(`${s.site} (${s.river}): ${s.speciesRichness} spp. · tilapia ${s.tilapiaCatchKg}/${s.totalCatchKg} kg (${(s.weightRatio * 100).toFixed(1)}%, ln R = ${s.lnWeightRatio.toFixed(2)})`)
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
            ln (Nile tilapia weight ratio)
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
            const label = `${s.site} (${s.speciesRichness} spp.): total catch ${s.totalCatchKg} kg · Nile tilapia ${s.tilapiaCatchKg} kg (${(s.weightRatio * 100).toFixed(1)}%)`;
            return (
              <g key={s.site} tabIndex={0} onFocus={() => setHover(label)} onMouseEnter={() => setHover(label)} onMouseLeave={() => setHover(null)}>
                <rect x={bx} y={yCatch(s.totalCatchKg)} width={w} height={yCatch(0) - yCatch(s.totalCatchKg)} rx={3} fill="#94a3b8" />
                <rect x={bx + w + 4} y={yCatch(s.tilapiaCatchKg)} width={w} height={Math.max(2, yCatch(0) - yCatch(s.tilapiaCatchKg))} rx={3} fill="#be123c" />
                <text x={bx + bw / 2} y={H - M.b + 16} textAnchor="middle" fontSize={11.5} fontWeight={600} fill="#334155">
                  {s.site}
                </text>
                <text x={bx + bw / 2} y={H - M.b + 31} textAnchor="middle" fontSize={10} fill="#64748b">
                  {s.speciesRichness} spp.
                </text>
              </g>
            );
          })}
          <text x={15} y={(M.t + H - M.b) / 2} transform={`rotate(-90 15 ${(M.t + H - M.b) / 2})`} textAnchor="middle" fontSize={11.5} fill="#334155">
            Mean catch per survey (kg)
          </text>
        </svg>
      )}
      {mode === 'catch' && (
        <div className="mt-1 flex gap-4 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-slate-400" /> Total fish catch (kg)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-rose-700" /> Invasive Nile tilapia catch (kg)
          </span>
        </div>
      )}
      <Readout text={hover} />
    </ChartFrame>
  );
}

function GuMesocosmChart() {
  const [hover, setHover] = useState<string | null>(null);
  const rows = evidence.gu2014.mesocosmGrowth;
  const W = 560;
  const H = 295;
  const M = { l: 54, r: 20, t: 30, b: 54 };
  const x = scaleBand<string>().domain(rows.map((r) => `${r.speciesRichness} sp${r.speciesRichness > 1 ? 'p.' : '.'}`)).range([M.l, W - M.r]).padding(0.32);
  const y = scaleLinear().domain([0, 2.5]).range([H - M.b, M.t]);

  return (
    <ChartFrame
      title="Experiment 2 — Nile tilapia relative growth in lab mesocosms (Fig. 6)"
      sourceId="gu-e3"
      caption={
        <>
          Mean ± SD 2-week relative growth ((final − initial)/initial) of juvenile Nile tilapia across substitutive richness treatments (3
          replicates each). {evidence.gu2014.mesocosmStats.anova}; {evidence.gu2014.mesocosmStats.regression}. Growth fell by{' '}
          <strong>80.8 %</strong> between 1-species and 5-species assemblages.
        </>
      }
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
          const label = `${key} (${r.composition}): relative growth ${r.meanGrowth.toFixed(2)} ± ${r.sd.toFixed(2)}`;
          return (
            <g key={key} tabIndex={0} onFocus={() => setHover(label)} onMouseEnter={() => setHover(label)} onMouseLeave={() => setHover(null)}>
              <rect
                x={bx}
                y={y(r.meanGrowth)}
                width={bw}
                height={y(0) - y(r.meanGrowth)}
                rx={5}
                fill={r.nativeSpecies === 0 ? '#94a3b8' : '#047857'}
                fillOpacity={r.nativeSpecies === 0 ? 0.8 : 0.45 + r.nativeSpecies * 0.13}
              />
              <line x1={bx + bw / 2} x2={bx + bw / 2} y1={y(Math.max(0, r.meanGrowth - r.sd))} y2={y(r.meanGrowth + r.sd)} stroke="#0a2f39" strokeWidth={1.5} />
              <line x1={bx + bw / 2 - 7} x2={bx + bw / 2 + 7} y1={y(r.meanGrowth + r.sd)} y2={y(r.meanGrowth + r.sd)} stroke="#0a2f39" strokeWidth={1.5} />
              <line x1={bx + bw / 2 - 7} x2={bx + bw / 2 + 7} y1={y(Math.max(0, r.meanGrowth - r.sd))} y2={y(Math.max(0, r.meanGrowth - r.sd))} stroke="#0a2f39" strokeWidth={1.5} />
              <text x={bx + bw / 2} y={y(r.meanGrowth + r.sd) - 11} textAnchor="middle" fontSize={11} fontWeight={600} fill="#0a2f39" fontFamily="JetBrains Mono, monospace">
                {r.meanGrowth.toFixed(2)}
              </text>
              <text x={bx + bw / 2} y={H - M.b + 16} textAnchor="middle" fontSize={11.5} fontWeight={600} fill="#334155">
                {key}
              </text>
              <text x={bx + bw / 2} y={H - M.b + 31} textAnchor="middle" fontSize={10} fill="#64748b">
                +{r.nativeSpecies} native
              </text>
            </g>
          );
        })}
        <text x={15} y={(M.t + H - M.b) / 2} transform={`rotate(-90 15 ${(M.t + H - M.b) / 2})`} textAnchor="middle" fontSize={11.5} fill="#334155">
          Relative growth (g g⁻¹)
        </text>
      </svg>
      <Readout text={hover} />
    </ChartFrame>
  );
}

// ------------------------------------------------------------------ 3. Sperfeld et al. 2010 (Row 144)

function SperfeldVarianceChart() {
  const [hover, setHover] = useState<string | null>(null);
  const bars = [
    { label: 'Richness S → Cryptomonas (NS)', r2: 0.005, p: 'P = 0.89', kind: 'diversity', text: '< 0.01' },
    { label: 'Richness S → C. raciborskii (NS)', r2: 0.06, p: 'P = 0.18', kind: 'diversity', text: '0.06' },
    { label: "Shannon H' → C. raciborskii (NS)", r2: 0.03, p: 'P = 0.39', kind: 'diversity', text: '0.03' },
    { label: "Shannon H' → Cryptomonas (in full model)", r2: 0.06, p: 'P = 0.035 (+)', kind: 'diversity', text: '0.06' },
    { label: 'Herbivore density → Cryptomonas (Table 2)', r2: 0.31, p: 'P < 0.001 (+)', kind: 'trophic', text: '0.31' },
    { label: 'Resident C. reinhardtii → Cryptomonas (Table 2)', r2: 0.31, p: 'P < 0.001 (−)', kind: 'trait', text: '0.31' },
  ];
  const COLOR: Record<string, string> = { diversity: '#94a3b8', trophic: '#b45309', trait: '#0f4c5c' };
  const W = 640;
  const rowH = 34;
  const M = { l: 292, r: 66, t: 10, b: 30 };
  const H = M.t + M.b + bars.length * rowH;
  const x = scaleLinear().domain([0, 0.4]).range([M.l, W - M.r]);

  return (
    <ChartFrame
      title="Diversity experiment: explained variance (r²) of richness vs. herbivory & species identity"
      sourceId="spe-e2"
      caption={
        <>
          Direct species richness (S) at day 14 had no significant effect on either invader (Results p. 1004). For <em>Cryptomonas</em> sp.,
          adding herbivore density (r² = 0.31) and resident <em>C. reinhardtii</em> (r² = 0.31) explained <strong>68 %</strong> of total
          variance (Table 2), cutting residual Shannon H’ from 0.20 (univariate) to just 0.06.
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Sperfeld 2010 variance explained bar chart">
        {[0, 0.1, 0.2, 0.3, 0.4].map((t) => (
          <g key={t}>
            <line x1={x(t)} x2={x(t)} y1={M.t} y2={H - M.b} stroke="#eef2f4" />
            <text x={x(t)} y={H - 10} textAnchor="middle" fontSize={11} fill="#64748b">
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
              <rect x={x(0)} y={yy + 7} width={Math.max(3, x(b.r2) - x(0))} height={rowH - 14} rx={4} fill={COLOR[b.kind]} />
              <text x={x(b.r2) + 7} y={yy + rowH / 2 + 4} fontSize={11} fill="#475569" fontFamily="JetBrains Mono, monospace">
                r²={b.text}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="mt-1 flex flex-wrap gap-3 text-xs text-slate-600">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-slate-400" /> Taxonomic diversity (S / H’)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-amber-700" /> Top-down herbivory
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-river-700" /> Resident species identity
        </span>
      </div>
      <Readout text={hover} />
    </ChartFrame>
  );
}

type HerbRegime = 'without' | 'low' | 'high';

function SperfeldRegimeExplorer() {
  const [regime, setRegime] = useState<HerbRegime>('high');
  const [regTab, setRegTab] = useState<'Productivity' | 'Diversity'>('Productivity');

  const regimeOutcome: Record<
    HerbRegime,
    {
      subtitle: string;
      cy: { status: string; tone: string; note: string };
      cr: { status: string; tone: string; note: string };
    }
  > = {
    without: {
      subtitle: 'No rotifer herbivore (B. calyciflorus absent) — pure nutrient competition dominates (Figs 4 & 7).',
      cy: { status: 'Strong invasion (+)', tone: 'bg-emerald-50 border-emerald-200 text-emerald-900', note: 'Always increased strongly in biomass regardless of resident composition (strong nutrient competitor).' },
      cr: { status: 'Extinct / resisted (−)', tone: 'bg-rose-50 border-rose-200 text-rose-900', note: 'Consistently failed to establish; outcompeted for nutrients under stable dilution.' },
    },
    low: {
      subtitle: 'Low/temporary herbivory (<2 ind. mL⁻¹) — inedible Ankistrodesmus gracilis colonies drove rotifers extinct (Figs 5b, 6 & 7).',
      cy: { status: 'Strong invasion (+)', tone: 'bg-emerald-50 border-emerald-200 text-emerald-900', note: 'Always reached high biomass: A. gracilis indirectly facilitated C. raciborskii by eliminating grazing.' },
      cr: { status: 'Mostly failed (−)', tone: 'bg-rose-50 border-rose-200 text-rose-900', note: 'Rarely established without grazing relief from resident nutrient competitors.' },
    },
    high: {
      subtitle: 'High/intense herbivory (>4 ind. mL⁻¹) — A. gracilis absent, rotifers persisted across days 14–36 (Figs 5b, 6 & 7).',
      cy: { status: 'Never detected (−)', tone: 'bg-rose-50 border-rose-200 text-rose-900', note: 'Slow growth prevented compensating grazing losses; completely repelled by dense rotifers.' },
      cr: { status: 'Invaded positively (+)', tone: 'bg-emerald-50 border-emerald-200 text-emerald-900', note: 'Fast growth compensated grazing & exploited recycled nutrients (suppressed only where C. reinhardtii dominated).' },
    },
  };

  const cur = regimeOutcome[regime];
  const regRows = evidence.sperfeld2010.regressions.filter((r) => r.experiment === regTab);

  return (
    <div className="space-y-5">
      <ChartFrame
        title="Opposite invader outcomes across herbivory & resident-trait regimes (Figs 4, 6 & 7)"
        sourceId="spe-e4"
        controls={
          <Segmented<HerbRegime>
            label="Herbivory regime"
            value={regime}
            onChange={setRegime}
            options={[
              { value: 'without', label: 'Without herbivory' },
              { value: 'low', label: 'Low herbivory (A. gracilis)' },
              { value: 'high', label: 'High herbivory (no A. gracilis)' },
            ]}
          />
        }
        caption="Switching the grazing regime (driven by whether resident Ankistrodesmus gracilis formed inedible colonies) flips invasion success in opposite directions for the two functionally distinct invaders — independent of resident species richness."
      >
        <p className="mb-3 text-sm text-slate-600">{cur.subtitle}</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className={`rounded-xl border p-4 transition ${cur.cy.tone}`}>
            <div className="flex items-center justify-between gap-2">
              <p className="font-serif text-base font-semibold italic">Cylindrospermopsis raciborskii</p>
              <span className="rounded-full bg-white/80 px-2.5 py-0.5 font-mono text-xs font-bold">{cur.cy.status}</span>
            </div>
            <p className="mt-1 text-[11px] opacity-80">Slow-growing · strong nutrient competitor · peak at 40 µg P L⁻¹ (r² = 0.66)</p>
            <p className="mt-2.5 text-sm leading-relaxed">{cur.cy.note}</p>
          </div>
          <div className={`rounded-xl border p-4 transition ${cur.cr.tone}`}>
            <div className="flex items-center justify-between gap-2">
              <p className="font-serif text-base font-semibold italic">Cryptomonas sp.</p>
              <span className="rounded-full bg-white/80 px-2.5 py-0.5 font-mono text-xs font-bold">{cur.cr.status}</span>
            </div>
            <p className="mt-1 text-[11px] opacity-80">Fast-growing · edible · poor nutrient competitor · peak 80–160 µg P L⁻¹ (r² = 0.54)</p>
            <p className="mt-2.5 text-sm leading-relaxed">{cur.cr.note}</p>
          </div>
        </div>
      </ChartFrame>

      <ChartFrame
        title="Published regression summary (Table 2, p. 1002)"
        sourceId="spe-e2"
        controls={
          <Segmented<'Productivity' | 'Diversity'>
            label="Table 2 section"
            value={regTab}
            onChange={setRegTab}
            options={[
              { value: 'Productivity', label: 'Productivity experiment (n = 21)' },
              { value: 'Diversity', label: 'Diversity experiment (n = 30)' },
            ]}
          />
        }
        caption="Transcribed verbatim from Table 2 of Sperfeld et al. (2010). Coefficients are linear slopes or quadratic terms (mean ± SE)."
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500">
                <th className="px-3 py-2 font-semibold">Model</th>
                <th className="px-3 py-2 font-semibold">Dependent variable</th>
                <th className="px-3 py-2 font-semibold">Independent variable</th>
                <th className="px-3 py-2 font-semibold">Coeff ± SE</th>
                <th className="px-3 py-2 font-semibold">t / df</th>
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
                  <td className="px-3 py-2 font-mono text-slate-500">
                    {r.t} ({r.df})
                  </td>
                  <td className="px-3 py-2 font-mono text-slate-700">{r.p}</td>
                  <td className="px-3 py-2 font-mono font-semibold text-river-900">{r.r2.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ChartFrame>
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
      <SectionHeader eyebrow="Task 3 · Reported quantitative evidence" title="Evidence explorer">
        Interactive visualisations built directly from the published tables, figures, and supplementary data of the three Hi Knowledge
        freshwater studies. Every panel links back to its exact source.
      </SectionHeader>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Segmented<StudyId>
          label="Study"
          value={view}
          onChange={setView}
          options={[
            { value: 'leprieur2008', label: 'Row #95 · Leprieur 2008 (Fishes)' },
            { value: 'gu2014', label: 'Row #71 · Gu 2014 (Tilapia)' },
            { value: 'sperfeld2010', label: 'Row #144 · Sperfeld 2010 (Phytoplankton)' },
          ]}
        />
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <StudyDot color={study.color} /> <VerdictPill verdict={study.verdict} label={study.verdictLabel} />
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
          <Card className="grid gap-4 p-5 sm:grid-cols-3">
            {evidence.gu2014.fieldRegressions.map((r) => (
              <div key={r.label} className="rounded-lg bg-emerald-50/70 p-3.5">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-medium text-emerald-950">{r.label}</p>
                  <SourceBadge id={r.sourceId} compact />
                </div>
                <p className="mt-2 font-mono text-lg font-bold text-emerald-800">R² = {r.r2.toFixed(3)}</p>
                <p className="font-mono text-xs text-emerald-900/80">
                  F = {r.f}, P = {r.p}
                </p>
              </div>
            ))}
          </Card>
        </div>
      )}

      {view === 'sperfeld2010' && (
        <div className="space-y-5">
          <SperfeldVarianceChart />
          <SperfeldRegimeExplorer />
        </div>
      )}
    </div>
  );
}
