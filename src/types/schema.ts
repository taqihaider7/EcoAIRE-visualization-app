// Core data model for the H–O–C–E comparison.
// The canonical data lives in data/processed/hoce_studies.json (reproducibility material);
// these interfaces describe it and are enforced by src/data/dataIntegrity.test.ts.

export type Pillar = 'H' | 'O' | 'C' | 'E';
export type StudyId = 'leprieur2008' | 'petruzzella2018' | 'cuthbert2018';
export type Verdict = 'Questioned' | 'Supported' | 'Conditional';
export type MeaningFamily = 'A' | 'B';

/** A precise pointer into a publication: verbatim quote + section + figure/table label + URL. */
export interface SourceRef {
  id: string;
  kind: 'text' | 'table' | 'figure' | 'data';
  /** Short label shown on badges, e.g. "Table 1", "Fig. 2", "Results ¶2". */
  label: string;
  /** Section of the paper where the passage appears. */
  section: string;
  /** Verbatim passage copied from the open-access full text (may be shortened with "…"). */
  quote: string;
  /** Deep link (PMC full text / publisher page). */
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
  inWorkbook: boolean;
  excelRow?: number;
  workbookVerdict?: string;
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
  pmcid: string;
  pmcUrl: string;
  license: string;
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

// ---------- Evidence (numbers transcribed from the papers' tables/text/supplementary data) ----------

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

export interface MonocultureRow {
  metric: string;
  unit: string;
  treatment: string;
  group: 'Bare' | 'Rooted' | 'Non-rooted';
  mean: number;
  sd: number;
  t: number | null;
  p: string;
  significant: boolean;
}

export interface FrPoint {
  prey: string;
  status: 'native' | 'invasive';
  density: number;
  eaten: number;
}

export interface SwitchPoint {
  ratio: string;
  proportionNativeSupplied: number;
  proportionNativeEaten: number;
  se: number;
  n: number;
}

export interface EvidenceData {
  leprieur2008: {
    correlations: CorrelationRow[];
    partitioning: PartitionRow[];
    invasionLevels: { level: string; basins: number; nativeSpecies: number }[];
    sourceIds: { correlations: string; partitioning: string; levels: string };
  };
  petruzzella2018: {
    colonization: { treatment: string; colonized: number; total: number }[];
    monocultures: MonocultureRow[];
    overyielding: { percent: number; rootedMonoBiomass: string; nonRootedMonoBiomass: string };
    sourceIds: { colonization: string; monocultures: string; overyielding: string };
  };
  cuthbert2018: {
    frParameters: { prey: string; status: 'native' | 'invasive'; firstOrderTerm: number; p: string }[];
    frPoints: FrPoint[];
    switching: SwitchPoint[];
    stats: { label: string; value: string }[];
    dataOrigin: string;
    sourceIds: { fr: string; switching: string; stats: string };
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
