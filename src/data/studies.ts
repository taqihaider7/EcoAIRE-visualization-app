import raw from '../../data/processed/hoce_studies.json';
import hikRaw from './hik_br_summary.json';
import suppRaw from './supplementary_summary.json';
import type {
  Contrast,
  FrPoint,
  HikSummary,
  HoceDataset,
  Pillar,
  SourceRef,
  Study,
  StudyId,
  SwitchPoint,
} from '../types/schema';

interface SupplementarySummary {
  leprieur2008: {
    source: string;
    levels: Record<string, string>;
    levelCounts: Record<string, number>;
    fig2CaptionCounts: Record<string, number>;
    countNote: string;
    basins: [number, number, number, string][];
  };
  cuthbert2018: {
    source: string;
    frRaw: (FrPoint & { replicate: number })[];
    frMeans: { status: 'native' | 'invasive'; density: number; mean: number; se: number; n: number }[];
    switching: SwitchPoint[];
    note: string;
  };
}

export const supplementary = suppRaw as unknown as SupplementarySummary;
export const hik = hikRaw as unknown as HikSummary;

const base = raw as unknown as HoceDataset;

/** Dataset with Cuthbert et al. raw supplementary data merged into the evidence block. */
export const dataset: HoceDataset = {
  ...base,
  evidence: {
    ...base.evidence,
    cuthbert2018: {
      ...base.evidence.cuthbert2018,
      frPoints: supplementary.cuthbert2018.frRaw.map(({ prey, status, density, eaten }) => ({ prey, status, density, eaten })),
      switching: supplementary.cuthbert2018.switching,
    },
  },
};

export const studies: Study[] = dataset.studies;
export const evidence = dataset.evidence;
export const hypothesis = dataset.hypothesis;

export const PILLARS: { id: Pillar; name: string; question: string }[] = [
  { id: 'H', name: 'Hypothesis', question: 'What does the study claim?' },
  { id: 'O', name: 'Operationalization', question: 'How is it tested? Which variables or measures?' },
  { id: 'C', name: 'Context', question: 'Which ecological or experimental conditions matter?' },
  { id: 'E', name: 'Evidence', question: 'Does the evidence support, contradict, or stay neutral?' },
];

export const studyById = (id: StudyId): Study => {
  const s = studies.find((x) => x.id === id);
  if (!s) throw new Error(`Unknown study ${id}`);
  return s;
};

const sourceIndex = new Map<string, { source: SourceRef; study: Study }>();
for (const study of studies) for (const source of study.sources) sourceIndex.set(source.id, { source, study });

export const getSource = (id: string) => sourceIndex.get(id);
export const allSourceIds = () => [...sourceIndex.keys()];

export const VERDICT_STYLE: Record<string, { text: string; bg: string; border: string; dot: string }> = {
  Supported: { text: 'text-emerald-800', bg: 'bg-emerald-50', border: 'border-emerald-200', dot: 'bg-emerald-600' },
  Conditional: { text: 'text-amber-800', bg: 'bg-amber-50', border: 'border-amber-200', dot: 'bg-amber-600' },
  Questioned: { text: 'text-rose-800', bg: 'bg-rose-50', border: 'border-rose-200', dot: 'bg-rose-600' },
  Undecided: { text: 'text-slate-700', bg: 'bg-slate-100', border: 'border-slate-300', dot: 'bg-slate-500' },
};

// ---------------------------------------------------------------------------------------------
// Measurement vs. meaning: analytical contrasts (author's synthesis, each anchored in sources)
// ---------------------------------------------------------------------------------------------

export const contrasts: Contrast[] = [
  {
    id: 'lep-vs-pet',
    title: 'Same meaning, different measurement',
    pair: ['Leprieur et al. 2008', 'Petruzzella et al. 2018'],
    kind: 'measurement',
    verdictShift: 'Questioned → Supported',
    summary:
      'Both studies test the classic Eltonian meaning — more native species, less invasion, via competition. The verdicts diverge because of how and where that idea is measured: a correlation across 597 river basins in which propagule pressure varies freely, versus a manipulated richness gradient with propagule input held constant.',
    whatStaysTheSame: [
      'Biodiversity = number of native species (Hi-K category “Number of native species”).',
      'Mechanism invoked = competition among residents and invader.',
      'Invasion stage = establishment.',
    ],
    whatChanges: [
      { dimension: 'Design', left: 'Observational correlation (residuals of Poisson GLM)', right: 'Manipulated richness 0–4 spp., 6 replicates', kind: 'measurement' },
      { dimension: 'Resistance metric', left: 'Count of established non-native species per basin', right: 'Colonisation (rooting), biomass and RGR of one invader', kind: 'measurement' },
      { dimension: 'Spatial grain', left: 'Whole river basin, global extent', right: '10 L mesocosm, single greenhouse', kind: 'measurement' },
      { dimension: 'Propagule pressure', left: 'Uncontrolled; proxied by GDP, urban area, population (≈70 % of independent effect)', right: 'Fixed: two fragments per mesocosm', kind: 'measurement' },
      { dimension: 'Taxon', left: 'Fishes (9,968 spp.)', right: 'Submerged macrophytes (4 natives, 1 invader)', kind: 'measurement' },
    ],
    takeaway:
      'This is the well-known scale “invasion paradox”, which Petruzzella et al. explicitly discuss: richness–resistance relationships are negative at small scales and absent or positive at large scales because extrinsic covariates (propagule pressure, disturbance, heterogeneity) dominate. The difference is mostly one of measurement and scale, not of what “biotic resistance” means.',
    sourceIds: ['lep-h1', 'lep-e1', 'lep-e2', 'pet-h1', 'pet-c3', 'pet-e1'],
  },
  {
    id: 'pet-vs-cut',
    title: 'Genuinely different meaning',
    pair: ['Petruzzella et al. 2018', 'Cuthbert et al. 2018'],
    kind: 'meaning',
    verdictShift: 'Supported → Conditional',
    summary:
      'These studies use the same label for different ideas. For Petruzzella et al., resistance is a community property emerging from resource competition among plants. For Cuthbert et al., resistance is mortality inflicted on the invader by a resident enemy — and the presence of more native (prey) species can actually weaken it.',
    whatStaysTheSame: [
      'Both are controlled experiments in freshwater systems.',
      'Both cite Elton-style biotic resistance as the hypothesis under test.',
    ],
    whatChanges: [
      { dimension: 'Agent of resistance', left: 'Competing native plants (same trophic level)', right: 'A native predator (higher trophic level)', kind: 'meaning' },
      { dimension: 'Mechanism', left: 'Pre-emption of nutrients/space; selection effect; limiting similarity', right: 'Consumption: functional response, prey switching, preference', kind: 'meaning' },
      { dimension: 'Role of native diversity', left: 'More native species → stronger resistance', right: 'An extra native prey species → weaker resistance (predator diverted)', kind: 'meaning' },
      { dimension: 'Resistance metric', left: 'Invader colonisation and growth', right: 'Number of invaders eaten; Chesson’s α', kind: 'measurement' },
    ],
    takeaway:
      'A “Conditional” verdict in Cuthbert et al. does not contradict Petruzzella et al.: they test different causal claims. Treating both as tests of one hypothesis hides that the predation version predicts the opposite effect of native diversity (diversity can dilute enemy pressure).',
    sourceIds: ['pet-h2', 'pet-e4', 'cut-h1', 'cut-h2', 'cut-e3'],
  },
  {
    id: 'cut-exp1-vs-exp2',
    title: 'Measurement flips the verdict within one study',
    pair: ['Cuthbert 2018 · Experiment 1', 'Cuthbert 2018 · Experiment 2'],
    kind: 'measurement',
    verdictShift: 'Apparent resistance → Resistance fails',
    summary:
      'Same predator, same invader, same lab. Offered alone, the invasive amphipod is eaten about as readily as the native mayfly (overlapping functional-response CIs) — which would read as support for predator-based resistance. Offered together, the predator prefers the native prey at every ratio and never switches, so the invader escapes.',
    whatStaysTheSame: ['Species, arenas, temperature, starvation protocol.', 'Meaning of resistance: predation on the invader.'],
    whatChanges: [
      { dimension: 'Prey context', left: 'Single prey species, densities 2–32', right: 'Both prey, seven ratios 2:28 … 28:2', kind: 'measurement' },
      { dimension: 'Metric', left: 'Functional response (attack rate, handling time)', right: 'Chesson’s selectivity index α (0.5 = no preference)', kind: 'measurement' },
      { dimension: 'Duration', left: '24 h feeding', right: '3 h with prey replacement', kind: 'measurement' },
    ],
    takeaway:
      'Single-prey assays systematically overstate predator-based resistance; the operational choice of offering alternative prey changes the conclusion without changing the hypothesis.',
    sourceIds: ['cut-o1', 'cut-o2', 'cut-e1', 'cut-e2'],
  },
];

/** Six analytic dimensions used in the cross-study comparison table. */
export const dimensions: { dimension: string; kind: 'measurement' | 'meaning'; values: Record<StudyId, string> }[] = [
  {
    dimension: 'What counts as “biotic” resistance',
    kind: 'meaning',
    values: {
      leprieur2008: 'Native species richness of the whole fish fauna',
      petruzzella2018: 'Native plant richness and functional identity',
      cuthbert2018: 'A resident predator (in presence of native prey)',
    },
  },
  {
    dimension: 'Causal mechanism',
    kind: 'meaning',
    values: {
      leprieur2008: 'Competition (assumed, not measured)',
      petruzzella2018: 'Resource competition; selection effect; limiting similarity',
      cuthbert2018: 'Predation; prey preference and (lack of) switching',
    },
  },
  {
    dimension: 'Expected effect of more native species',
    kind: 'meaning',
    values: {
      leprieur2008: 'More resistance',
      petruzzella2018: 'More resistance',
      cuthbert2018: 'Can be less resistance (predator diverted to native prey)',
    },
  },
  {
    dimension: 'Measure of invasion success',
    kind: 'measurement',
    values: {
      leprieur2008: 'Number of established non-native species',
      petruzzella2018: 'Colonisation, root/shoot DW, RGR of one invader',
      cuthbert2018: 'Invaders consumed; Chesson’s α',
    },
  },
  {
    dimension: 'Design & control of propagule pressure',
    kind: 'measurement',
    values: {
      leprieur2008: 'Observational; propagule pressure proxied statistically',
      petruzzella2018: 'Experimental; propagule input fixed',
      cuthbert2018: 'Experimental; prey densities fixed',
    },
  },
  {
    dimension: 'Scale',
    kind: 'measurement',
    values: {
      leprieur2008: 'Global, river basin',
      petruzzella2018: 'Mesocosm (10 L)',
      cuthbert2018: 'Arena (8 cm), individual predator',
    },
  },
];
