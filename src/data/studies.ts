import raw from '../../data/processed/hoce_studies.json';
import hikRaw from './hik_br_summary.json';
import suppRaw from './supplementary_summary.json';
import type {
  Contrast,
  HikSummary,
  HoceDataset,
  Pillar,
  SourceRef,
  Study,
  StudyId,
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
}

export const supplementary = suppRaw as unknown as SupplementarySummary;
export const hik = hikRaw as unknown as HikSummary;
export const dataset = raw as unknown as HoceDataset;

export const studies: Study[] = dataset.studies;
export const evidence = dataset.evidence;
export const hypothesis = dataset.hypothesis;

/** Base-path aware image URLs (works for GitHub Pages subpaths and local preview). */
const ASSET_BASE = import.meta.env.BASE_URL ?? './';
export const studyImages: Record<StudyId, string> = {
  leprieur2008: `${ASSET_BASE}images/study-leprieur.jpg`,
  gu2014: `${ASSET_BASE}images/study-gu.jpg`,
  sperfeld2010: `${ASSET_BASE}images/study-sperfeld.jpg`,
};
export const studyImagesWebp: Record<StudyId, string> = {
  leprieur2008: `${ASSET_BASE}images/study-leprieur.webp`,
  gu2014: `${ASSET_BASE}images/study-gu.webp`,
  sperfeld2010: `${ASSET_BASE}images/study-sperfeld.webp`,
};
export const heroImage = `${ASSET_BASE}images/hero-watershed.jpg`;
export const heroImageWebp = `${ASSET_BASE}images/hero-watershed.webp`;

/** H–O–C–E detail labels that flag divergence across studies (highlighted by the matrix toggle). */
export const DIVERGENCE_LABELS = new Set([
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
  'Verdict',
]);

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
  Undecided: { text: 'text-amber-800', bg: 'bg-amber-50', border: 'border-amber-200', dot: 'bg-amber-600' },
  Questioned: { text: 'text-rose-800', bg: 'bg-rose-50', border: 'border-rose-200', dot: 'bg-rose-600' },
};

// ---------------------------------------------------------------------------------------------
// Measurement vs. meaning: analytical contrasts across the three Hi Knowledge freshwater rows
// ---------------------------------------------------------------------------------------------

export const contrasts: Contrast[] = [
  {
    id: 'lep-vs-gu',
    title: 'Same taxon, different scale, metric & invasion stage',
    pair: ['Leprieur et al. 2008', 'Gu et al. 2014'],
    kind: 'both',
    verdictShift: 'Questioned → Supported',
    summary:
      'Both studies test freshwater fish species richness under Elton’s biotic resistance label, yet reach opposite verdicts. Most of the split is measurement and scale (global observational basin counts dominated by human GDP vs. local river catches & controlled 2-week mesocosms), paired with a subtle conceptual shift: Leprieur asks whether native richness blocks establishment, whereas Gu explicitly redefines resistance as suppressing the biomass and growth of an already-established invader.',
    whatStaysTheSame: [
      'Taxonomic group = freshwater fishes.',
      'Hi Knowledge biodiversity predictor = “Number of native species”.',
      'Core causal family = competitive resource use by diverse native fish assemblages.',
    ],
    whatChanges: [
      { dimension: 'Invasion stage claimed', left: 'Preventing establishment of self-reproducing populations', right: 'Suppressing biomass & somatic growth of an already-established invader', kind: 'meaning' },
      { dimension: 'Response metric', left: 'Count of established non-native species per basin', right: 'Weight ratio (W_tilapia/W_all), total catch weight, and juvenile relative growth', kind: 'measurement' },
      { dimension: 'Design & propagule control', left: 'Observational across 597 basins; GDP/urban/pop drive 70.36 % of independent effect', right: 'Field surveys across 5 rivers + substitutive mesocosm experiment (fixed density)', kind: 'measurement' },
      { dimension: 'Spatial grain', left: 'Whole river basins worldwide (>80 % of Earth’s land)', right: '5 South China river reaches & 150 L mesocosm tanks', kind: 'measurement' },
    ],
    takeaway:
      'Changing from presence/absence counts at continental scales to invader biomass and individual growth at local scales — where propagule pressure and regional covariates no longer mask species interactions — flips the verdict from Questioned to Supported.',
    sourceIds: ['lep-h1', 'lep-e1', 'lep-e2', 'gu-h1', 'gu-h2', 'gu-e1', 'gu-e3'],
  },
  {
    id: 'gu-vs-spe',
    title: 'Genuinely different meaning: taxonomic richness vs. trophic & trait resistance',
    pair: ['Gu et al. 2014', 'Sperfeld et al. 2010'],
    kind: 'meaning',
    verdictShift: 'Supported → Undecided',
    summary:
      'Both are controlled freshwater experiments manipulating resident species richness, yet Sperfeld et al. broaden what “biotic resistance” means by embedding diversity inside a two-trophic-level food web (nutrients + generalist rotifer herbivory + specific resident and invader functional traits). Once top-down herbivory and resident species identity (inedible Ankistrodesmus gracilis; competing Chlamydomonas reinhardtii) are tracked, species richness per se explains virtually zero variance (r² < 0.01 and 0.06).',
    whatStaysTheSame: [
      'Both are manipulative freshwater laboratory/mesocosm experiments.',
      'Both test manipulated resident species richness gradients (Hi-K: Number of native species).',
      'Both measure quantitative invader biomass change over time.',
    ],
    whatChanges: [
      { dimension: 'Agent of resistance', left: 'Single trophic level: competing native fish species richness', right: 'Multi-trophic food web: generalist herbivore density + resident edibility/trait identity', kind: 'meaning' },
      { dimension: 'Role of species richness', left: 'Richness directly suppresses invader growth (R² = 0.673, P < 0.001)', right: 'Richness per se has no effect (P = 0.89 & 0.18); specific species identity drives herbivory', kind: 'meaning' },
      { dimension: 'Invader trait contrast', left: 'Single omnivorous invader (Nile tilapia)', right: 'Two functionally opposite invaders responding in opposite directions to grazing', kind: 'meaning' },
      { dimension: 'Timeframe & system', left: '2-week juvenile somatic growth in 150 L tanks', right: '22-day (~20 generations) pelagic population change log₂(day 36 / day 14)', kind: 'measurement' },
    ],
    takeaway:
      'Even at small experimental scales, whether biotic resistance is “supported” depends on what counts as the hypothesis: if biotic resistance means species richness reduces invasion, Sperfeld contradicts it; if it means resident biota and trophic interactions (herbivory + traits) regulate invasion, Sperfeld shows strong — but invader-specific — biotic control, explaining its Hi Knowledge “Undecided” coding.',
    sourceIds: ['gu-h2', 'gu-e3', 'spe-h1', 'spe-c2', 'spe-e1', 'spe-e4'],
  },
  {
    id: 'spe-within',
    title: 'Within one study: invader traits & model specification flip the reading',
    pair: ['C. raciborskii (strong competitor)', 'Cryptomonas sp. (fast-growing edible)'],
    kind: 'both',
    verdictShift: 'Herbivory repels vs. facilitates',
    summary:
      'Inside Sperfeld et al.’s identical resident phytoplankton communities, the exact same biotic factor — generalist herbivory by Brachionus calyciflorus, governed by whether inedible Ankistrodesmus gracilis is present — produces opposite invasion outcomes for the two invaders. Moreover, regressing Cryptomonas invasibility on Shannon H’ alone suggests a positive effect (r² = 0.20, P = 0.013) that collapses to r² = 0.06 once herbivory and resident C. reinhardtii are included.',
    whatStaysTheSame: [
      'Identical 30 resident microcosms (3, 4, or 6 species at 80 µg P L⁻¹) and identical herbivore.',
      'Same operational invasibility formula: Eq. 1 log₂(biomass day 36 / day 14).',
    ],
    whatChanges: [
      { dimension: 'Response to intense herbivory', left: 'Never detected (grazing completely repels slow-growing C. raciborskii)', right: 'Positive invasion (grazing frees nutrients for fast-growing Cryptomonas)', kind: 'meaning' },
      { dimension: 'Response without herbivory / with A. gracilis', left: 'Always reaches high biomass (superior nutrient competitor)', right: 'Fails to establish / goes extinct (poor nutrient competitor)', kind: 'meaning' },
      { dimension: 'Peak nutrient level (Fig. 2b)', left: '40 µg P L⁻¹ (low herbivory; quadratic r² = 0.66)', right: '80–160 µg P L⁻¹ (intermediate herbivory; quadratic r² = 0.54)', kind: 'measurement' },
      { dimension: 'Diversity metric model (Table 2)', left: 'Unrelated to both S (P = 0.18) and H’ (P = 0.39)', right: 'H’ drops from r² = 0.20 (univariate) to 0.06 (multiple regression with herbivory & C. reinhardtii)', kind: 'measurement' },
    ],
    takeaway:
      'Testing biotic resistance on only one invader species — or regressing on a diversity index without tracking trophic and species-identity covariates — can conceal opposite trait-dependent mechanisms.',
    sourceIds: ['spe-c1', 'spe-e1', 'spe-e2', 'spe-e3', 'spe-e4'],
  },
];

/** Six analytic dimensions used in the cross-study comparison table. */
export const dimensions: { dimension: string; kind: 'measurement' | 'meaning'; values: Record<StudyId, string> }[] = [
  {
    dimension: 'What counts as “biotic resistance”',
    kind: 'meaning',
    values: {
      leprieur2008: 'Native fish richness blocking establishment of new species',
      gu2014: 'Native fish richness suppressing biomass & growth of an established invader',
      sperfeld2010: 'Interplay of diversity, top-down herbivory, productivity & species traits',
    },
  },
  {
    dimension: 'Primary causal mechanism tested',
    kind: 'meaning',
    values: {
      leprieur2008: 'Competitive niche saturation (assumed, not measured directly)',
      gu2014: 'Local resource competition / complete resource use by diverse native carps',
      sperfeld2010: 'Generalist herbivory mediated by resident edibility (A. gracilis) + invader traits',
    },
  },
  {
    dimension: 'Role of taxonomic species richness (S)',
    kind: 'meaning',
    values: {
      leprieur2008: 'Null (overridden by human activity)',
      gu2014: 'Strong negative predictor in rivers and mesocosms',
      sperfeld2010: 'Negligible per se (r² < 0.01 & 0.06); species identity & grazing dominate',
    },
  },
  {
    dimension: 'Operational measure of invasion success',
    kind: 'measurement',
    values: {
      leprieur2008: 'Number of established non-native fish species (GLM residuals)',
      gu2014: 'Tilapia weight ratio ln(W_tilapia/W_all), total catch (kg), 2-week relative growth',
      sperfeld2010: 'Rate of population change log₂(biomass day 36 / day 14) over ~20 generations',
    },
  },
  {
    dimension: 'Study design & control of propagule pressure',
    kind: 'measurement',
    values: {
      leprieur2008: 'Global observational (n = 597); propagule pressure proxied by GDP, urban %, population',
      gu2014: 'Paired regional fishery surveys (16 surveys) + substitutive outdoor mesocosms',
      sperfeld2010: 'Factorial lab microcosms (productivity gradient + random 3/4/6-spp. assemblies ± grazer)',
    },
  },
  {
    dimension: 'Spatial & temporal scale',
    kind: 'measurement',
    values: {
      leprieur2008: 'Whole river basins worldwide; contemporary snapshot',
      gu2014: '5 Guangdong river reaches (2011–2013) & 150 L tanks (2 weeks)',
      sperfeld2010: '100 mL pelagic microcosms (36 days; 22-day invasion ≈ 20 generations)',
    },
  },
];
