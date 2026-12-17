# LimnoLens — Freshwater Biotic Resistance Explorer (H–O–C–E)

**Project:** EcoAIRE (TIB) Candidate Screening Task — Ref. 44/2026  
**Live Application (GitHub Pages):** [https://taqihaider7.github.io/EcoAIRE-visualization-app/](https://taqihaider7.github.io/EcoAIRE-visualization-app/)

**LimnoLens** is an interactive, client-side web application exploring how the **Biotic Resistance Hypothesis (`BR`)** from the [Hi Knowledge Invasion Biology Hypothesis Network](https://hi-knowledge.org/invasion-biology/) is interpreted, operationalized, and empirically tested across **three freshwater publications drawn strictly from the official Hi Knowledge Excel workbook** (`Hi-K_Biotic_resistance.xlsx`, Rows **#95**, **#71**, and **#144**). Every coded claim and interactive chart traces directly back to verbatim excerpts, tables, figures, and DOIs.

---

## Interface Screenshots

| Overview & Hi Knowledge Baseline | H–O–C–E Matrix & Source Traceability Drawer |
| :---: | :---: |
| ![Overview](docs/screenshots/01-overview.png) | ![H–O–C–E Matrix with Source Trace Drawer](docs/screenshots/02-hoce-matrix-drawer.png) |

| Measurement vs. Meaning Explorer (Task 4) | Hi Knowledge Network & Excel Workbook (Task 1) |
| :---: | :---: |
| ![Measurement vs. Meaning Explorer](docs/screenshots/03-meaning-vs-measurement.png) | ![Hi Knowledge Network](docs/screenshots/06-hik-network.png) |

| Evidence Explorer — Leprieur et al. (2008, Row #95) | Evidence Explorer — Gu et al. (2014, Row #71) |
| :---: | :---: |
| ![Evidence Explorer Leprieur](docs/screenshots/04-evidence-leprieur.png) | ![Evidence Explorer Gu](docs/screenshots/05-evidence-gu.png) |

| Evidence Explorer — Sperfeld et al. (2010, Row #144) |
| :---: |
| ![Evidence Explorer Sperfeld](docs/screenshots/07-evidence-sperfeld.png) |

---

## Selected Hypothesis & Three Freshwater Publications (Strictly from Hi Knowledge)

### Hypothesis (Task 1)
- **Biotic Resistance Hypothesis (`BR`)** — *"An ecosystem with high biodiversity is more resistant against non-native species than an ecosystem with lower biodiversity"* (Elton, 1958; Jeschke & Heger, 2018).
- In the official Hi Knowledge expert-annotated workbook (`data/raw/Hi-K_Biotic_resistance.xlsx`, $n = 170$ coded empirical tests globally), **20 tests** are classified as freshwater or mixed-habitat (15 strictly freshwater plus 5 mixed-habitat tests: 3 terrestrial & freshwater, 1 freshwater & marine, 1 terrestrial/freshwater/marine). Across these 20 tests, evidence is evenly split (**8 Supported, 4 Undecided, 8 Questioned**) and exhibits a sharp methodological divide: observational tests are **58.3% Questioned** (7/12), whereas experimental tests are **62.5% Supported** (5/8).

### Three Focal Publications (Task 2 — All Directly Inside `Hi-K_Biotic_resistance.xlsx`)

1. **Row #95 (`Questioned`) — Leprieur F, Beauchard O, Blanchet S, Oberdorff T, Brosse S (2008).** *Fish invasions in the world's river systems: when natural processes are blurred by human activities.* **PLoS Biology** 6(2): e28 (pp. 404–410).  
   - **DOI:** [10.1371/journal.pbio.0060028](https://doi.org/10.1371/journal.pbio.0060028) · **Full Text:** [PMC2225436](https://pmc.ncbi.nlm.nih.gov/articles/PMC2225436/)  
   - **Summary:** Global observational synthesis of 1,055 river basins (597 modeled; 9,968 fish species). Native richness shows no negative correlation with non-native richness residuals ($r_s = -0.034$, $p = 0.400$; Table 1) and explains only 5.16% of independent effect vs. 70.36% for human activity indicators (Table 2).

2. **Row #71 (`Supported`) — Gu DE, Luo D, Xu M, Ma GM, Mu XD, Luo JR, Hu YC (2014).** *Species diversity defends against the invasion of Nile tilapia (Oreochromis niloticus).* **Knowledge and Management of Aquatic Ecosystems** 414: 07 (pp. 1–11).  
   - **DOI:** [10.1051/kmae/2014018](https://doi.org/10.1051/kmae/2014018) · **Open Access:** [KMAE Full Text](https://www.kmae-journal.org/articles/kmae/full_html/2014/01/kmae140018/kmae140018.html)  
   - **Summary:** Paired river surveys across 5 Guangdong sites (16 surveys) and substitutive outdoor mesocosms (1–5 fish species using 4 native carps). Explicitly focuses on **post-establishment suppression** of Nile tilapia biomass (site $R^2 = 0.988, P = 0.001$; 16 surveys $R^2 = 0.798, P < 0.001$) and juvenile somatic growth (drops 80.8% from 1.98 ± 0.11 to 0.38 ± 0.05; ANOVA $F(4,16)=25.56, P < 0.001$; Fig. 6).

3. **Row #144 (`Undecided`) — Sperfeld E, Schmidtke A, Gaedke U, Weithoff G (2010).** *Productivity, herbivory, and species traits rather than diversity influence invasibility of experimental phytoplankton communities.* **Oecologia** 163(4): 997–1010.  
   - **DOI:** [10.1007/s00442-010-1594-4](https://doi.org/10.1007/s00442-010-1594-4) · **PubMed:** [20213148](https://pubmed.ncbi.nlm.nih.gov/20213148/)  
   - **Summary:** Factorial freshwater phytoplankton microcosms (productivity gradient 10–640 µg P L⁻¹; random 3/4/6-species resident assemblies ± rotifer herbivore *Brachionus calyciflorus*) challenged by two contrasting invaders (*Cylindrospermopsis raciborskii* and *Cryptomonas* sp.). Manipulated species richness $S$ has no effect ($P = 0.89, r^2 < 0.01$ and $P = 0.18, r^2 = 0.06$); instead, herbivory and functional traits of resident (*Ankistrodesmus gracilis*, *Chlamydomonas reinhardtii*) and invasive species drive opposite outcomes (Table 2, Figs 2–8).

**Foundational References:**
- Elton CS (1958). *The Ecology of Invasions by Animals and Plants*. Methuen, London.
- Jeschke JM, Heger T (eds.) (2018). *Invasion Biology: Hypotheses and Evidence*. CABI, Wallingford. [hi-knowledge.org/invasion-biology](https://hi-knowledge.org/invasion-biology/)

---

## Methodology (Summary — see full ≤1-page note in [docs/methodology.md](docs/methodology.md))

1. **Hi Knowledge Baseline:** Archived `Biology_v1.json` and `Hi-K_Biotic_resistance.xlsx` and parsed all 170 global tests plus the 20 tests whose habitat matches freshwater (15 strictly freshwater + 5 mixed-habitat) via `data/scripts/process_hik_data.py`.
2. **H–O–C–E Extraction:** Inspected full published texts (plus Leprieur's `Dataset S1`, 1,055 basins) and structured each study into **Hypothesis (H)**, **Operationalization (O)**, **Context (C)**, and **Evidence (E)** with verbatim excerpts and DOI links in `data/processed/hoce_studies.json` (curated extraction checked by automated tests).
3. **Measurement vs. Meaning (Task 4):**
   - *Measurement, scale & stage shift (Leprieur 2008 vs. Gu 2014):* Same taxon (freshwater fishes) and biodiversity predictor (`Number of native species`), but moving from global observational basin counts (human activity = 70.36%) to local river catches and controlled mesocosms measuring **post-establishment biomass & somatic growth** flips the verdict (*Questioned* → *Supported*).
   - *Genuine meaning shift (Gu 2014 vs. Sperfeld 2010 & within Sperfeld 2010):* Both are controlled freshwater richness experiments, yet Sperfeld embeds richness in a two-trophic-level food web where richness per se is negligible and **top-down generalist herbivory + resident/invader traits** control resistance in opposite directions for the two invaders (*Supported* → *Undecided*).

---

## Repository & Reproducibility Materials

```text
├── .github/workflows/deploy.yml          # Automated GitHub Pages build & deployment
├── data/
│   ├── raw/
│   │   ├── Biology_v1.json               # Archived Hi Knowledge 12-hypothesis network
│   │   ├── Hi-K_Biotic_resistance.xlsx   # Archived official Hi Knowledge BR workbook
│   │   └── supplementary/
│   │       └── leprieur2008_DatasetS1.xls # Leprieur et al. (2008) 1,055-basin dataset
│   ├── scripts/
│   │   ├── process_hik_data.py           # Reproduces hik_br_summary.json (Python stdlib only)
│   │   └── process_supplementary.py      # Reproduces supplementary_summary.json & basins CSV
│   └── processed/
│       ├── hik_br_summary.json           # Generated Hi Knowledge network & Excel counts
│       ├── hoce_studies.json             # Canonical H–O–C–E extraction & verbatim source refs
│       ├── leprieur2008_basins.csv       # Clean CSV export of 1,055 river basins
│       └── supplementary_summary.json    # Processed data powering the global basin map
├── docs/
│   ├── methodology.md                    # Standalone <=1-page methodology description
│   └── screenshots/                      # Live browser screenshots embedded above
└── src/
    ├── types/schema.ts                   # Strict TypeScript interfaces
    ├── lib/                              # Hash router, CSV/citation export, text-fragment & chart helpers (+ unit tests)
    ├── data/
    │   ├── studies.ts                    # Typed dataset loader, asset URLs & Measurement-vs-Meaning contrasts
    │   └── __tests__/dataIntegrity.test.ts # Vitest citation, row-ID, URL, sync & statistical integrity tests
    └── components/                       # Modular React + SVG/D3 interactive views
```

---

## Local Development, Testing & Reproducibility

**Prerequisites:** Node.js ≥ 22.12 and Python ≥ 3.10 (optional, for re-running data scripts).

```bash
npm install
npm run dev          # Start local dev server
npm run test         # Run Vitest data-integrity and library unit tests
npm run build        # TypeScript typecheck + production bundle into dist/
npm run preview      # Preview production build locally
```

Tabs, the selected Evidence study, and open source passages are deep-linkable through the URL hash (e.g. `#/evidence/gu2014?source=gu-e3`), so views survive refresh and work with browser Back/Forward.

To regenerate the processed Hi Knowledge and supplementary datasets from `data/raw/`:

```bash
npm run data         # runs both Python scripts below
# or individually:
python data/scripts/process_hik_data.py
python data/scripts/process_supplementary.py
```

The canonical H–O–C–E extraction (`data/processed/hoce_studies.json`) is curated from the published papers; there is no automated PDF extractor. Its workbook row IDs, verdicts, source IDs, URL schemes, and key statistics are validated by `src/data/__tests__/dataIntegrity.test.ts`.

---

## AI-Assisted Tools Disclosure

In accordance with the EcoAIRE screening task requirements, **Google Antigravity** (powered by Gemini and Claude models) was used as an AI coding and research assistant during this project to:
- Parse the official Hi Knowledge dataset (`Biology_v1.json`, `Hi-K_Biotic_resistance.xlsx`) and assist in structuring the H–O–C–E JSON extraction from the full PDFs of Leprieur et al. (2008), Gu et al. (2014), and Sperfeld et al. (2010).
- Write the Python reproducibility scripts, React/TypeScript/Tailwind/D3 interactive frontend components, Vitest integrity tests, and browser visual checks.
- Scientific claims, verbatim quotes, and published statistical values were transcribed from the source PDFs and checked against the archived Hi Knowledge workbook (`Rows #71, #95, #144`). Automated tests validate workbook row IDs, verdicts, source resolution, HTTPS links, JSON copy sync, and a subset of key published statistics; remaining values were verified manually during extraction. Subscription PDFs are not redistributed in this repository.
