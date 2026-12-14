// Core data model for the H–O–C–E comparison.
// All three focal studies come directly from Hi-K_Biotic_resistance.xlsx (Rows 71, 95, 144).
// Canonical data lives in data/processed/hoce_studies.json and is checked by dataIntegrity.test.ts.

export type Pillar = 'H' | 'O' | 'C' | 'E';
export type StudyId = 'leprieur2008' | 'gu2014' | 'sperfeld2010';
export type Verdict = 'Questioned' | 'Supported' | 'Undecided';
export type MeaningFamily = 'A' | 'B' | 'C';

/** A precise pointer into a publication: verbatim quote + section + figure/table label + URL. */
export interface SourceRef {
  id: string;
  kind: 'text' | 'table' | 'figure' | 'data';
  /** Short label shown on badges, e.g. "Table 1", "Fig. 6", "Results p. 1004". */
  label: string;
  /** Section / page of the paper where the passage appears. */
  section: string;
  /** Verbatim passage copied from the paper (may be shortened with "…"). */
  quote: string;
  /** Direct DOI / full-text link. */
  url: string;
}

export interface Detail {
  label: string;
  value: string;
}

export interface PillarEntry {
  headline: string;
  details: Detail[];
  sourceIds: string[];
}

export interface HiKnowledgeLink {
  inWorkbook: true;
  excelRow: number;
  workbookVerdict: Verdict;
  biodiversityMeasure: string;
  susceptibilityMeasure: string;
  note: string;
}

export interface Study {
  id: StudyId;
  shortName: string;
  authors: string;
  year: number;
  title: string;
  journal: string;
  doi: string;
  doiUrl: string;
  fullTextUrl?: string;
  fullTextLabel?: string;
  access: string;
  taxon: string;
  system: string;
  scale: string;
  color: string;
  verdict: Verdict;
  verdictLabel: string;
  meaningFamily: MeaningFamily;
  meaningLabel: string;
  oneLiner: string;
  hiKnowledge: HiKnowledgeLink;
  hoce: Record<Pillar, PillarEntry>;
  sources: SourceRef[];
}

// ---------- Evidence (numbers transcribed verbatim from the papers' tables/figures/text) ----------

export interface CorrelationRow {
  hypothesis: string;
  variable: string;
  rs: number;
  p: string;
  significant: boolean;
}

export interface PartitionRow {
  variable: string;
  group: 'Human activity' | 'Environment (biotic acceptance)' | 'Native richness';
  effect: number;
  ciLow: number;
  ciHigh: number;
}

export interface GuSiteRow {
  site: string;
  river: string;
  speciesRichness: number;
  totalCatchKg: number;
  tilapiaCatchKg: number;
  weightRatio: number;
  lnWeightRatio: number;
}

export interface GuGrowthRow {
  speciesRichness: number;
  nativeSpecies: number;
  composition: string;
  meanGrowth: number;
  sd: number;
}

export interface SperfeldRegressionRow {
  experiment: 'Productivity' | 'Diversity';
  model: 'Linear' | 'Quadratic' | 'Multiple linear';
  dependent: string;
  independent: string;
  coeff: string;
  t: number;
  p: string;
  df: number;
  r2: number;
}

export interface SperfeldInvaderRegime {
  invader: string;
  traits: string;
  peakNutrient: string;
  withoutHerbivory: string;
  lowHerbivoryAg: string;
  highHerbivory: string;
  richnessEffect: string;
  shannonEffect: string;
}

export interface EvidenceData {
  leprieur2008: {
    correlations: CorrelationRow[];
    partitioning: PartitionRow[];
    invasionLevels: { level: string; basins: number; nativeSpecies: number }[];
    sourceIds: { correlations: string; partitioning: string; levels: string };
  };
  gu2014: {
    sites: GuSiteRow[];
    siteNote: string;
    fieldRegressions: { label: string; f: number; p: string; r2: number; sourceId: string }[];
    mesocosmGrowth: GuGrowthRow[];
    mesocosmStats: { anova: string; regression: string };
    sourceIds: { sites: string; surveys: string; mesocosm: string };
  };
  sperfeld2010: {
    diversityNullTests: { invader: string; predictor: string; t: number; df: number; p: string; r2: number; direction: string }[];
    cryptomonasVariance: { factor: string; soloR2?: number; multipleR2: number; p: string; sign: string }[];
    regressions: SperfeldRegressionRow[];
    invaderRegimes: SperfeldInvaderRegime[];
    sourceIds: { productivity: string; diversity: string; regimes: string };
  };
}

export interface HoceDataset {
  hypothesis: {
    id: string;
    name: string;
    definition: string;
    origin: string;
    hiKnowledgeUrl: string;
  };
  studies: Study[];
  evidence: EvidenceData;
}

// ---------- Hi Knowledge processed summary (data/processed/hik_br_summary.json) ----------

export interface HikNode {
  id: string;
  name: string;
  n1: number;
  n2: number;
  n3: number;
  x: number;
  y: number;
  excel_filename: string;
}

export interface HikLink {
  source: string;
  target: string;
  value: number;
}

export interface HikSubset {
  n: number;
  verdict: Record<string, number>;
  design: Record<string, number>;
  design_x_verdict: { design: string; verdict: string; n: number }[];
  biodiversity_measure: Record<string, number>;
  susceptibility_measure: Record<string, number>;
  habitat: Record<string, number>;
  setting: Record<string, number>;
}

export interface HikStudy {
  excelRow: number;
  authors: string;
  year: string;
  title: string;
  journal: string;
  verdict: string;
  biodiversityMeasure: string;
  susceptibilityMeasure: string;
  taxa: string[];
  continents: string[];
  habitat: string;
  design: string;
  setting: string;
}

export interface HikSummary {
  source: { network: string; workbook: string; sheet: string };
  network: { nodes: HikNode[]; links: HikLink[]; note: string };
  all: HikSubset;
  freshwater: HikSubset;
  freshwaterStudies: HikStudy[];
}

// ---------- Measurement vs. meaning analysis ----------

export type DifferenceKind = 'measurement' | 'meaning' | 'both';

export interface Contrast {
  id: string;
  title: string;
  pair: [string, string];
  kind: DifferenceKind;
  verdictShift: string;
  summary: string;
  whatStaysTheSame: string[];
  whatChanges: { dimension: string; left: string; right: string; kind: 'measurement' | 'meaning' }[];
  takeaway: string;
  sourceIds: string[];
}
