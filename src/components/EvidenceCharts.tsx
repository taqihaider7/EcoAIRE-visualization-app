import { useMemo, useState, type ReactNode } from 'react';
import { scaleBand, scaleLinear } from 'd3-scale';
import { line, curveMonotoneX } from 'd3-shape';
import { evidence, studyById, supplementary } from '../data/studies';
import type { StudyId } from '../types/schema';
import { Card, SectionHeader, Segmented, SourceBadge, StudyDot, VerdictPill } from './ui';

// ------------------------------------------------------------------ shared bits

function ChartFrame({ title, sourceId, caption, children, controls }: { title: string; sourceId: string; caption: ReactNode; children: ReactNode; controls?: ReactNode }) {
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
    <div className="min-h-[24px] font-mono text-xs text-slate-600" aria-live="polite">
      {text ?? <span className="text-slate-400">Hover or focus a mark to read its value.</span>}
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

// ------------------------------------------------------------------ Leprieur et al. 2008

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
  const H = 330;
  const x = scaleLinear().domain([-180, 180]).range([0, W]);
  const y = scaleLinear().domain([75, -57]).range([0, H]);
  const basins = supplementary.leprieur2008.basins;
  const counts = supplementary.leprieur2008.levelCounts;
  const levelKey: Record<number, string> = { 0: 'unclassified', 1: '0–5 %', 2: '5–25 %', 3: '25–95 %' };

  return (
    <ChartFrame
      title="Where non-native fishes dominate: 1,055 river basins"
      sourceId="lep-d1"
      caption={
        <>
          Each dot is a river mouth from the authors' Dataset S1, coloured by the share of non-native species (the classes of Fig. 1A). Hotspots
          (red) sit in economically developed regions — the human-activity pattern that overrides biotic resistance. Counts from Dataset S1 (
          {Object.entries(counts).map(([k, v]) => `${k}: ${v}`).join(', ')}) differ slightly from the Fig. 2 caption (544 / 240 / 271).
        </>
      }
      controls={
        <div className="flex flex-wrap gap-2">
          {[1, 2, 3].map((l) => {
            const on = levels.includes(l);
            return (
              <button key={l} type="button" aria-pressed={on} onClick={() => setLevels((c) => (on ? c.filter((v) => v !== l) : [...c, l]))} className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium cursor-pointer ${on ? 'border-slate-300 bg-white text-slate-800' : 'border-dashed border-slate-300 text-slate-400'}`}>
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: on ? LEVEL_STYLE[l].color : '#cbd5e1' }} />
                {LEVEL_STYLE[l].label} <span className="font-mono text-slate-500">n={counts[levelKey[l]]}</span>
              </button>
            );
          })}
        </div>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full rounded-lg bg-[#f1f6f8]" role="img" aria-label="Scatter map of river basin mouths coloured by non-native species share">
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
            <circle key={b[3] + b[0]} cx={x(b[0])} cy={y(b[1])} r={b[2] === 3 ? 3.4 : 2.6} fill={LEVEL_STYLE[b[2]].color} fillOpacity={0.85} stroke="#fff" strokeWidth={0.4} onMouseEnter={() => setHover(`${b[3]} · ${LEVEL_STYLE[b[2]].label} · ${b[1].toFixed(1)}°, ${b[0].toFixed(1)}°`)} onMouseLeave={() => setHover(null)}>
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
      title="What explains non-native richness? (hierarchical partitioning)"
      sourceId="lep-e2"
      caption={
        <>
          Independent effect (% of total independent contribution, n = 597) with 95 % bootstrap intervals, Table 2. The three human variables sum to{' '}
          <strong>{human.toFixed(2)} %</strong>; native richness — the biotic-resistance predictor — contributes 5.16 % (and its sign is not negative, see right).
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Bar chart of independent effects">
        {[0, 10, 20, 30, 40, 50].map((t) => (
          <g key={t}>
            <line x1={x(t)} x2={x(t)} y1={M.t} y2={H - M.b} stroke="#eef2f4" />
            <text x={x(t)} y={H - 10} textAnchor="middle" fontSize={11} fill="#64748b">{t}%</text>
          </g>
        ))}
        {rows.map((r, i) => {
          const yy = M.t + i * rowH;
          const c = GROUP_COLOR[r.group];
          return (
            <g key={r.variable} tabIndex={0} onFocus={() => setHover(`${r.variable}: ${r.effect}% [${r.ciLow}; ${r.ciHigh}]`)} onMouseEnter={() => setHover(`${r.variable}: ${r.effect}% [95% CI ${r.ciLow}; ${r.ciHigh}] · ${r.group}`)} onMouseLeave={() => setHover(null)}>
              <text x={M.l - 8} y={yy + rowH / 2 + 4} textAnchor="end" fontSize={12} fill="#334155" fontWeight={r.group === 'Native richness' ? 700 : 400}>{r.variable}</text>
              <rect x={x(0)} y={yy + 6} width={x(r.effect) - x(0)} height={rowH - 12} rx={3} fill={c} opacity={0.85} />
              <line x1={x(r.ciLow)} x2={x(r.ciHigh)} y1={yy + rowH / 2} y2={yy + rowH / 2} stroke="#0a2f39" strokeWidth={1.4} />
              <line x1={x(r.ciLow)} x2={x(r.ciLow)} y1={yy + rowH / 2 - 4} y2={yy + rowH / 2 + 4} stroke="#0a2f39" />
              <line x1={x(r.ciHigh)} x2={x(r.ciHigh)} y1={yy + rowH / 2 - 4} y2={yy + rowH / 2 + 4} stroke="#0a2f39" />
              <text x={x(r.ciHigh) + 6} y={yy + rowH / 2 + 4} fontSize={11} fill="#475569" fontFamily="JetBrains Mono, monospace">{r.effect.toFixed(1)}</text>
            </g>
          );
        })}
      </svg>
      <div className="mt-1 flex flex-wrap gap-3 text-xs text-slate-600">
        {['Human activity', 'Environment (biotic acceptance)', 'Native richness'].map((g) => (
          <span key={g} className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm" style={{ background: GROUP_COLOR[g] }} />{g}</span>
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
      title="Each hypothesis tested after controlling for the others"
      sourceId="lep-e1"
      caption={
        <>
          Spearman rs between residual non-native richness and each predictor (Table 1, n = 597; filled = significant after Bonferroni, p &lt; 0.006). Biotic
          resistance predicts a <em>negative</em> value for native richness; the observed rs = −0.034 (p = 0.400) is indistinguishable from zero.
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Lollipop chart of Spearman correlations">
        {[-0.2, 0, 0.2, 0.4, 0.6].map((t) => (
          <g key={t}>
            <line x1={x(t)} x2={x(t)} y1={M.t} y2={H - M.b} stroke={t === 0 ? '#94a3b8' : '#eef2f4'} />
            <text x={x(t)} y={H - 10} textAnchor="middle" fontSize={11} fill="#64748b">{t}</text>
          </g>
        ))}
        {rows.map((r, i) => {
          const yy = M.t + i * rowH + rowH / 2;
          const c = GROUP_COLOR[r.hypothesis];
          const focus = r.hypothesis === 'Biotic resistance';
          return (
            <g key={r.hypothesis + r.variable} tabIndex={0} onFocus={() => setHover(`${r.hypothesis} · ${r.variable}: rs = ${r.rs}, p = ${r.p}`)} onMouseEnter={() => setHover(`${r.hypothesis} · ${r.variable}: rs = ${r.rs}, p = ${r.p}`)} onMouseLeave={() => setHover(null)}>
              {focus && <rect x={4} y={yy - rowH / 2 + 2} width={W - 8} height={rowH - 4} rx={6} fill="#fff1f2" />}
              <text x={M.l - 8} y={yy + 4} textAnchor="end" fontSize={11.5} fill="#334155" fontWeight={focus ? 700 : 400}>
                <tspan fill={c} fontWeight={600}>{r.hypothesis.split(' ')[0]}{r.hypothesis.includes(' ') ? ` ${r.hypothesis.split(' ')[1][0]}.` : ''}</tspan> · {r.variable}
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

// ------------------------------------------------------------------ Petruzzella et al. 2018

function ColonizationChart() {
  const rows = evidence.petruzzella2018.colonization;
  return (
    <ChartFrame
      title="Did the invader take root?"
      sourceId="pet-e1"
      caption="Share of mesocosms where at least one Lagarosiphon major fragment rooted in the sediment (Results ¶1). Fisher's exact test: odds ratio = 0.045, p = 0.002."
    >
      <div className="space-y-5 py-2">
        {rows.map((r) => {
          const pct = (r.colonized / r.total) * 100;
          return (
            <div key={r.treatment}>
              <div className="flex items-baseline justify-between">
                <span className="text-sm font-medium text-slate-700">{r.treatment}</span>
                <span className="font-mono text-sm text-slate-700">
                  <strong className="text-lg text-river-900">{pct.toFixed(1)}%</strong> ({r.colonized}/{r.total})
                </span>
              </div>
              <div className="mt-1.5 flex h-6 gap-[2px]" aria-hidden>
                {Array.from({ length: r.total }).map((_, i) => (
                  <span key={i} className="flex-1 rounded-[2px]" style={{ background: i < r.colonized ? (r.treatment.startsWith('Bare') ? '#be123c' : '#e0a43a') : '#d6eaed', minWidth: 2 }} />
                ))}
              </div>
            </div>
          );
        })}
        <p className="text-xs text-slate-500">Each cell = one mesocosm; coloured = colonised.</p>
      </div>
    </ChartFrame>
  );
}

const METRICS = ['Shoot DW', 'RGR', 'Root DW', 'Root:shoot'] as const;
type Metric = (typeof METRICS)[number];
const GROUP_FILL: Record<string, string> = { Bare: '#94a3b8', Rooted: '#047857', 'Non-rooted': '#86c5a9' };

function MonocultureChart() {
  const [metric, setMetric] = useState<Metric>('Shoot DW');
  const [hover, setHover] = useState<string | null>(null);
  const rows = evidence.petruzzella2018.monocultures.filter((r) => r.metric === metric);
  const W = 560;
  const H = 280;
  const M = { l: 56, r: 16, t: 20, b: 52 };
  const x = scaleBand<string>().domain(rows.map((r) => r.treatment)).range([M.l, W - M.r]).padding(0.32);
  const ymax = Math.max(...rows.map((r) => r.mean + r.sd)) * 1.12;
  const y = scaleLinear().domain([0, ymax]).range([H - M.b, M.t]).nice();
  const fmt = (v: number) => (v < 0.1 ? v.toFixed(3) : v < 10 ? v.toFixed(2) : v.toFixed(1));
  return (
    <ChartFrame
      title="Invader performance in native monocultures"
      sourceId="pet-e2"
      controls={<Segmented<Metric> label="Invader response" value={metric} onChange={setMetric} options={METRICS.map((m) => ({ value: m, label: m }))} />}
      caption={
        <>
          Mean ± SD (n = 6) of <em>L. major</em> {metric} ({rows[0]?.unit}) from Table 2; contrasts vs. bare sediment by linear mixed model (★ p &lt; 0.05).
          Rooted natives — functionally most similar to the rooted invader — suppress it most, consistent with limiting similarity. Root metrics are highly
          variable (large SD).
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`Bar chart of invader ${metric} by native monoculture`}>
        {y.ticks(5).map((t) => (
          <g key={t}>
            <line x1={M.l} x2={W - M.r} y1={y(t)} y2={y(t)} stroke="#eef2f4" />
            <text x={M.l - 8} y={y(t) + 4} textAnchor="end" fontSize={11} fill="#64748b">{fmt(t)}</text>
          </g>
        ))}
        {rows.map((r) => {
          const bx = x(r.treatment)!;
          const bw = x.bandwidth();
          const label = `${r.treatment}: ${fmt(r.mean)} ± ${fmt(r.sd)}${r.t !== null ? ` · t = ${r.t}, p = ${r.p}` : ' (reference)'}`;
          return (
            <g key={r.treatment} tabIndex={0} onFocus={() => setHover(label)} onMouseEnter={() => setHover(label)} onMouseLeave={() => setHover(null)}>
              <rect x={bx} y={y(r.mean)} width={bw} height={Math.max(0, y(0) - y(r.mean))} rx={4} fill={GROUP_FILL[r.group]} />
              <line x1={bx + bw / 2} x2={bx + bw / 2} y1={y(Math.max(0, r.mean - r.sd))} y2={y(r.mean + r.sd)} stroke="#0a2f39" strokeWidth={1.3} />
              <line x1={bx + bw / 2 - 6} x2={bx + bw / 2 + 6} y1={y(r.mean + r.sd)} y2={y(r.mean + r.sd)} stroke="#0a2f39" strokeWidth={1.3} />
              {r.significant && <text x={bx + bw / 2} y={y(r.mean + r.sd) - 6} textAnchor="middle" fontSize={13} fill="#047857">★</text>}
              <text x={bx + bw / 2} y={H - M.b + 16} textAnchor="middle" fontSize={11.5} fontStyle={r.group === 'Bare' ? 'normal' : 'italic'} fill="#334155">{r.treatment}</text>
              <text x={bx + bw / 2} y={H - M.b + 31} textAnchor="middle" fontSize={10.5} fill="#64748b">{r.group}</text>
            </g>
          );
        })}
      </svg>
      <Readout text={hover} />
    </ChartFrame>
  );
}

function OveryieldingCard() {
  const o = evidence.petruzzella2018.overyielding;
  return (
    <ChartFrame
      title="Why richness works here: a selection effect"
      sourceId="pet-e3"
      caption="Loreau & Hector partitioning (Figs 3–4): the net biodiversity effect in 4-species mixtures came mainly from a positive selection effect (complementarity slightly negative) — i.e. from which species are present, not richness per se."
    >
      <div className="grid gap-4 py-2 sm:grid-cols-3">
        <div className="rounded-lg bg-emerald-50 p-4 text-center">
          <p className="font-serif text-3xl font-bold text-emerald-800">+{o.percent}%</p>
          <p className="mt-1 text-xs text-emerald-900">native biomass in 4-species mixtures vs. mean monoculture (overyielding)</p>
        </div>
        <div className="rounded-lg bg-slate-50 p-4 text-center">
          <p className="font-mono text-lg font-semibold text-slate-800">{o.rootedMonoBiomass}</p>
          <p className="mt-1 text-xs text-slate-600">rooted natives in monoculture</p>
        </div>
        <div className="rounded-lg bg-slate-50 p-4 text-center">
          <p className="font-mono text-lg font-semibold text-slate-800">{o.nonRootedMonoBiomass}</p>
          <p className="mt-1 text-xs text-slate-600">non-rooted natives in monoculture</p>
        </div>
      </div>
    </ChartFrame>
  );
}

// ------------------------------------------------------------------ Cuthbert et al. 2018

const PREY_COLOR = { native: '#047857', invasive: '#b45309' } as const;

function FunctionalResponseChart() {
  const [hover, setHover] = useState<string | null>(null);
  const pts = evidence.cuthbert2018.frPoints;
  const means = supplementary.cuthbert2018.frMeans;
  const W = 560;
  const H = 300;
  const M = { l: 50, r: 20, t: 16, b: 44 };
  const x = scaleLinear().domain([0, 34]).range([M.l, W - M.r]);
  const y = scaleLinear().domain([0, 18]).range([H - M.b, M.t]);
  const jitter = (status: string, rep: number) => (status === 'native' ? -1 : 1) * 0.35 + (rep - 2) * 0.22;
  const ln = line<{ density: number; mean: number }>().x((d) => x(d.density)).y((d) => y(d.mean)).curve(curveMonotoneX);
  return (
    <ChartFrame
      title="Experiment 1 — each prey offered alone"
      sourceId="cut-e1"
      caption="Prey eaten in 24 h by one Gammarus duebeni celticus at five densities. Dots = replicates from the authors' supplementary CSV; lines join replicate means (not the fitted Rogers model). Both prey show saturating type II responses with overlapping CIs in the paper (first-order terms −0.07 native, −0.05 invasive) — on its own, the invader looks just as exposed to predation."
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Functional response scatter plot">
        {y.ticks(6).map((t) => (
          <g key={t}>
            <line x1={M.l} x2={W - M.r} y1={y(t)} y2={y(t)} stroke="#eef2f4" />
            <text x={M.l - 8} y={y(t) + 4} textAnchor="end" fontSize={11} fill="#64748b">{t}</text>
          </g>
        ))}
        {[2, 4, 8, 16, 32].map((t) => (
          <text key={t} x={x(t)} y={H - M.b + 16} textAnchor="middle" fontSize={11} fill="#64748b">{t}</text>
        ))}
        <text x={(M.l + W - M.r) / 2} y={H - 6} textAnchor="middle" fontSize={11.5} fill="#334155">Prey density supplied</text>
        <text x={14} y={(M.t + H - M.b) / 2} transform={`rotate(-90 14 ${(M.t + H - M.b) / 2})`} textAnchor="middle" fontSize={11.5} fill="#334155">Prey eaten</text>
        {(['native', 'invasive'] as const).map((s) => (
          <path key={s} d={ln(means.filter((m) => m.status === s)) ?? ''} fill="none" stroke={PREY_COLOR[s]} strokeWidth={2.4} strokeDasharray={s === 'invasive' ? '7 4' : undefined} />
        ))}
        {supplementary.cuthbert2018.frRaw.map((p, i) => (
          <circle key={i} cx={x(p.density + jitter(p.status, p.replicate))} cy={y(p.eaten)} r={4.2} fill={PREY_COLOR[p.status]} fillOpacity={0.55} stroke="#fff" onMouseEnter={() => setHover(`${p.prey} (${p.status}) · density ${p.density} · replicate ${p.replicate} · eaten ${p.eaten}`)} onMouseLeave={() => setHover(null)} />
        ))}
      </svg>
      <div className="flex flex-wrap gap-4 text-xs text-slate-600">
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full" style={{ background: PREY_COLOR.native }} /> <em>Baetis rhodani</em> (native mayfly)</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full" style={{ background: PREY_COLOR.invasive }} /> <em>Crangonyx pseudogracilis</em> (invasive amphipod)</span>
        <span className="text-slate-400">n = {pts.length} arenas</span>
      </div>
      <Readout text={hover} />
    </ChartFrame>
  );
}

function SwitchingChart() {
  const [hover, setHover] = useState<string | null>(null);
  const [showSwitch, setShowSwitch] = useState(true);
  const pts = evidence.cuthbert2018.switching;
  const W = 560;
  const H = 320;
  const M = { l: 54, r: 20, t: 16, b: 46 };
  const x = scaleLinear().domain([0, 1]).range([M.l, W - M.r]);
  const y = scaleLinear().domain([0, 1]).range([H - M.b, M.t]);
  const sigmoid = useMemo(() => Array.from({ length: 51 }, (_, i) => i / 50).map((p) => ({ p, q: 1 / (1 + Math.exp(-12 * (p - 0.5))) })), []);
  const sline = line<{ p: number; q: number }>().x((d) => x(d.p)).y((d) => y(d.q));
  return (
    <ChartFrame
      title="Experiment 2 — both prey offered together"
      sourceId="cut-e2"
      controls={
        <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" className="accent-river-700" checked={showSwitch} onChange={(e) => setShowSwitch(e.target.checked)} /> Show what prey switching would look like
        </label>
      }
      caption={
        <>
          Proportion of native mayflies in the diet vs. their proportion supplied (mean ± SE, n = 6 per ratio, computed from the authors' supplementary CSV). Points above the
          1:1 line mean the predator over-eats natives. The observed curve stays above the line at every ratio — no switching onto the invader, so the invader is
          spared. Preference χ² = 59.29, p &lt; 0.001. The sigmoid is a hypothetical switching curve, as drawn in the paper's Fig. 2.
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Prey preference plot">
        {[0, 0.25, 0.5, 0.75, 1].map((t) => (
          <g key={t}>
            <line x1={M.l} x2={W - M.r} y1={y(t)} y2={y(t)} stroke="#eef2f4" />
            <line x1={x(t)} x2={x(t)} y1={M.t} y2={H - M.b} stroke="#eef2f4" />
            <text x={M.l - 8} y={y(t) + 4} textAnchor="end" fontSize={11} fill="#64748b">{t}</text>
            <text x={x(t)} y={H - M.b + 16} textAnchor="middle" fontSize={11} fill="#64748b">{t}</text>
          </g>
        ))}
        <path d={`M${x(0)},${y(0)} L${x(1)},${y(1)}`} stroke="#475569" strokeWidth={1.5} />
        <text x={x(0.8)} y={y(0.76)} fontSize={11} fill="#475569" transform={`rotate(-30 ${x(0.8)} ${y(0.76)})`}>no preference (1:1)</text>
        {showSwitch && <path d={sline(sigmoid) ?? ''} fill="none" stroke="#6d28d9" strokeDasharray="5 4" strokeWidth={1.6} opacity={0.8} />}
        {showSwitch && <text x={x(0.66)} y={y(0.97)} fontSize={11} fill="#6d28d9">hypothetical switching</text>}
        <path d={line<(typeof pts)[number]>().x((d) => x(d.proportionNativeSupplied)).y((d) => y(d.proportionNativeEaten)).curve(curveMonotoneX)(pts) ?? ''} fill="none" stroke={PREY_COLOR.native} strokeWidth={2.4} />
        {pts.map((p) => (
          <g key={p.ratio} tabIndex={0} onFocus={() => setHover(`${p.ratio} (native : invasive) → ${(p.proportionNativeEaten * 100).toFixed(1)}% native in diet ± ${(p.se * 100).toFixed(1)} (supplied ${(p.proportionNativeSupplied * 100).toFixed(1)}%)`)} onMouseEnter={() => setHover(`${p.ratio} (native : invasive) → ${(p.proportionNativeEaten * 100).toFixed(1)}% native in diet ± ${(p.se * 100).toFixed(1)} SE (supplied ${(p.proportionNativeSupplied * 100).toFixed(1)}%)`)} onMouseLeave={() => setHover(null)}>
            <line x1={x(p.proportionNativeSupplied)} x2={x(p.proportionNativeSupplied)} y1={y(Math.max(0, p.proportionNativeEaten - p.se))} y2={y(Math.min(1, p.proportionNativeEaten + p.se))} stroke={PREY_COLOR.native} />
            <circle cx={x(p.proportionNativeSupplied)} cy={y(p.proportionNativeEaten)} r={6} fill={PREY_COLOR.native} stroke="#fff" strokeWidth={1.5} />
          </g>
        ))}
        <text x={(M.l + W - M.r) / 2} y={H - 6} textAnchor="middle" fontSize={11.5} fill="#334155">Proportion of native prey supplied</text>
        <text x={14} y={(M.t + H - M.b) / 2} transform={`rotate(-90 14 ${(M.t + H - M.b) / 2})`} textAnchor="middle" fontSize={11.5} fill="#334155">Proportion native in diet</text>
      </svg>
      <Readout text={hover} />
    </ChartFrame>
  );
}

// ------------------------------------------------------------------ explorer

type View = StudyId;

export function EvidenceCharts() {
  const [view, setView] = useState<View>('leprieur2008');
  const [exp, setExp] = useState<'1' | '2' | 'both'>('both');
  const study = studyById(view);

  return (
    <div>
      <SectionHeader eyebrow="Task 3 · Reported evidence" title="Evidence explorer">
        The numbers behind each verdict, redrawn from the papers' tables and — where the authors published them — their raw supplementary data. Every chart links to its
        source.
      </SectionHeader>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Segmented<View>
          label="Study"
          value={view}
          onChange={setView}
          options={[
            { value: 'leprieur2008', label: 'Leprieur 2008 · fishes' },
            { value: 'petruzzella2018', label: 'Petruzzella 2018 · macrophytes' },
            { value: 'cuthbert2018', label: 'Cuthbert 2018 · invertebrates' },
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

      {view === 'petruzzella2018' && (
        <div className="grid gap-5 lg:grid-cols-[1fr_1.4fr]">
          <ColonizationChart />
          <MonocultureChart />
          <div className="lg:col-span-2">
            <OveryieldingCard />
          </div>
        </div>
      )}

      {view === 'cuthbert2018' && (
        <div className="space-y-5">
          <Segmented<'1' | '2' | 'both'>
            label="Experiment"
            value={exp}
            onChange={setExp}
            options={[
              { value: 'both', label: 'Side by side' },
              { value: '1', label: 'Exp. 1 · single prey' },
              { value: '2', label: 'Exp. 2 · two prey' },
            ]}
          />
          <div className={`grid gap-5 ${exp === 'both' ? 'lg:grid-cols-2' : ''}`}>
            {exp !== '2' && <FunctionalResponseChart />}
            {exp !== '1' && <SwitchingChart />}
          </div>
          <Card className="grid gap-3 p-5 sm:grid-cols-4">
            {evidence.cuthbert2018.stats.map((s) => (
              <div key={s.label}>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">{s.label}</p>
                <p className="font-mono text-sm text-slate-800">{s.value}</p>
              </div>
            ))}
          </Card>
        </div>
      )}
    </div>
  );
}
