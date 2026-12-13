# Biotic Resistance in Freshwater Ecosystems — Interactive H–O–C–E Explorer

**Project:** EcoAIRE (TIB) Candidate Screening Task — Ref. 44/2026  
**Live Application (GitHub Pages):** `https://<your-github-username>.github.io/<your-repo-name>/` *(update after enabling GitHub Pages — see [Deployment](#deploying-to-github-pages))*

An interactive, client-side web application exploring how the **Biotic Resistance Hypothesis (`BR`)** from the [Hi Knowledge Invasion Biology Hypothesis Network](https://hi-knowledge.org/invasion-biology/) is interpreted, operationalized, and empirically tested across **three open-access freshwater publications**. Every coded claim and chart traces directly back to verbatim passages, tables, figures, and archived datasets.

---

## Interface Screenshots

| Overview & Hi Knowledge Baseline | H–O–C–E Matrix & Source Traceability Drawer |
| :---: | :---: |
| ![Overview](docs/screenshots/01-overview.png) | ![H–O–C–E Matrix with Source Trace Drawer](docs/screenshots/02-hoce-matrix-drawer.png) |

| Measurement vs. Meaning Explorer (Task 4) | Hi Knowledge Network & Excel Workbook (Task 1) |
| :---: | :---: |
| ![Measurement vs. Meaning Explorer](docs/screenshots/03-meaning-vs-measurement.png) | ![Hi Knowledge Network](docs/screenshots/06-hik-network.png) |

| Evidence Explorer — Leprieur et al. (2008) | Evidence Explorer — Cuthbert et al. (2018) |
| :---: | :---: |
| ![Evidence Explorer Leprieur](docs/screenshots/04-evidence-leprieur.png) | ![Evidence Explorer Cuthbert](docs/screenshots/05-evidence-cuthbert.png) |

---

## Selected Hypothesis & Three Freshwater Publications

### Hypothesis (Task 1)
- **Biotic Resistance Hypothesis (`BR`)** — *"An ecosystem with high biodiversity is more resistant against non-native species than an ecosystem with lower biodiversity"* (Elton, 1958; Jeschke & Heger, 2018).
- In the official Hi Knowledge expert-annotated workbook (`data/raw/Hi-K_Biotic_resistance.xlsx`, $n = 170$ coded empirical tests globally; $n = 20$ freshwater tests), freshwater evidence is evenly split (**8 Supported, 4 Undecided, 8 Questioned**) and exhibits a sharp methodological divide: observational freshwater studies are **58.3% Questioned** (7/12), whereas experimental freshwater studies are **62.5% Supported** (5/8).

### Three Focal Publications (Task 2)
All three papers are **open access (CC BY)** with full verbatim traceability:

1. **Leprieur F, Beauchard O, Blanchet S, Oberdorff T, Brosse S (2008).** *Fish invasions in the world's river systems: when natural processes are blurred by human activities.* **PLoS Biology** 6(2): e28.  
   - **DOI:** [10.1371/journal.pbio.0060028](https://doi.org/10.1371/journal.pbio.0060028) · **Full Text:** [PMC2225436](https://pmc.ncbi.nlm.nih.gov/articles/PMC2225436/)  
   - **Hi Knowledge Link:** Directly coded in `Hi-K_Biotic_resistance.xlsx` (Row 95, *Questioned*).  
   - **Summary:** Global observational synthesis of 1,055 river basins (597 modeled; 9,968 fish species). Native richness shows no negative correlation with non-native richness residuals ($r_s = -0.034$, $p = 0.400$; Table 1) and accounts for only 5.16% of independent effect vs. 70.36% for human activity indicators (Table 2).

2. **Petruzzella A, Manschot J, van Leeuwen CHA, Grutters BMC, Bakker ES (2018).** *Mechanisms of invasion resistance of aquatic plant communities.* **Frontiers in Plant Science** 9: 134.  
   - **DOI:** [10.3389/fpls.2018.00134](https://doi.org/10.3389/fpls.2018.00134) · **Full Text:** [PMC5811644](https://pmc.ncbi.nlm.nih.gov/articles/PMC5811644/)  
   - **Summary:** Full-factorial greenhouse mesocosm experiment (72 mesocosms; 4 NW European submerged macrophytes vs. invasive *Lagarosiphon major*). Native vegetation reduces invader rooting colonization from 66.7% to 7.6% ($\text{OR} = 0.045$, $p = 0.002$), and invader growth declines with native richness — driven primarily by a **selection effect** (+29.2% native overyielding) and functionally similar rooted natives (*Myriophyllum spicatum*, *Potamogeton perfoliatus*; Table 2).

3. **Cuthbert RN, Dickey JWE, McMorrow C, Laverty C, Dick JTA (2018).** *Resistance is futile: lack of predator switching and a preference for native prey predict the success of an invasive prey species.* **Royal Society Open Science** 5: 180339.  
   - **DOI:** [10.1098/rsos.180339](https://doi.org/10.1098/rsos.180339) · **Full Text:** [PMC6124139](https://pmc.ncbi.nlm.nih.gov/articles/PMC6124139/)  
   - **Summary:** Laboratory microcosms testing native predatory amphipod *Gammarus duebeni celticus* on native mayfly *Baetis rhodani* vs. invasive amphipod *Crangonyx pseudogracilis*. Offered alone (Exp. 1), both prey suffer similar Type II functional responses; offered together across seven ratios (Exp. 2), the predator shows zero switching and strong preference for native prey ($\chi^2 = 59.29$, $p < 0.001$), collapsing predatory biotic resistance.

**Foundational References:**
- Elton CS (1958). *The Ecology of Invasions by Animals and Plants*. Methuen, London.
- Jeschke JM, Heger T (eds.) (2018). *Invasion Biology: Hypotheses and Evidence*. CABI, Wallingford. [hi-knowledge.org/invasion-biology](https://hi-knowledge.org/invasion-biology/)

---

## Methodology (Summary — see full ≤1-page note in [docs/methodology.md](docs/methodology.md))

1. **Hi Knowledge Baseline:** Archived `Biology_v1.json` and `Hi-K_Biotic_resistance.xlsx` and parsed all 170 global / 20 freshwater tests via `data/scripts/process_hik_data.py`.
2. **H–O–C–E Extraction:** Retrieved open-access JATS XML / PDFs and raw supplementary files (`Dataset S1` for Leprieur 2008; `rsos180339supp1/2.csv` for Cuthbert 2018), coding each study into **Hypothesis (H)**, **Operationalization (O)**, **Context (C)**, and **Evidence (E)** with verbatim source quotes and deep links in `data/processed/hoce_studies.json`.
3. **Measurement vs. Meaning (Task 4):**
   - *Measurement difference (same meaning family):* Leprieur (2008) vs. Petruzzella (2018) both test Eltonian diversity–competition resistance, but shifting spatial grain, propagule-pressure control, and response metrics flips the verdict (*Questioned* → *Supported*). Within Cuthbert (2018), shifting from single-prey FR to two-prey simultaneous choice flips apparent predatory resistance to failure.
   - *Genuine meaning difference:* Petruzzella (2018) vs. Cuthbert (2018) test distinct ecological mechanisms under one umbrella label — competitive resource pre-emption vs. enemy-mediated predation, where additional native prey species *weaken* rather than strengthen resistance.

---

## Repository & Reproducibility Materials

```text
├── .github/workflows/deploy.yml          # Automated GitHub Pages build & deployment
├── data/
│   ├── raw/
│   │   ├── Biology_v1.json               # Archived Hi Knowledge 12-hypothesis network
│   │   ├── Hi-K_Biotic_resistance.xlsx   # Archived official Hi Knowledge BR workbook
│   │   └── supplementary/                # Authors' raw supplementary files (Leprieur Dataset S1; Cuthbert CSVs)
│   ├── scripts/
│   │   ├── process_hik_data.py           # Reproduces hik_br_summary.json (Python stdlib only)
│   │   └── process_supplementary.py      # Reproduces supplementary_summary.json & basins CSV
│   └── processed/
│       ├── hik_br_summary.json           # Generated Hi Knowledge network & Excel counts
│       ├── hoce_studies.json             # Canonical H–O–C–E extraction & verbatim source refs
│       ├── leprieur2008_basins.csv       # Clean CSV export of 1,055 river basins
│       └── supplementary_summary.json    # Processed data powering BasinMap & Cuthbert charts
├── docs/
│   ├── methodology.md                    # Standalone <=1-page methodology description
│   └── screenshots/                      # Live browser screenshots embedded above
└── src/
    ├── types/schema.ts                   # Strict TypeScript interfaces
    ├── data/
    │   ├── studies.ts                    # Typed dataset loader & Measurement-vs-Meaning contrasts
    │   └── __tests__/dataIntegrity.test.ts # Vitest citation & numerical integrity tests
    └── components/                       # Modular React + SVG/D3 interactive views
```

---

## Local Development, Testing & Reproducibility

**Prerequisites:** Node.js ≥ 20 and Python ≥ 3.10 (optional, for re-running data scripts).

```bash
npm install
npm run dev          # Start local dev server
npm run test         # Run Vitest data & citation integrity tests
npm run build        # TypeScript typecheck + production bundle into dist/
npm run preview      # Preview production build locally
```

To regenerate the processed Hi Knowledge summary from the archived Excel workbook:

```bash
python data/scripts/process_hik_data.py
python data/scripts/process_supplementary.py
```

---

## Deploying to GitHub Pages

1. Create a public GitHub repository and push this project to `main`.
2. In your GitHub repository, open **Settings → Pages** and set **Source** to **GitHub Actions**.
3. The included workflow (`.github/workflows/deploy.yml`) automatically runs `npm test`, sets `VITE_BASE_PATH=/<repo-name>/`, builds `dist/`, and publishes to GitHub Pages.
4. Update the live URL at the top of this `README.md` with your published GitHub Pages address.

---

## AI-Assisted Tools Disclosure

In accordance with the EcoAIRE screening task requirements, **Google Antigravity** (powered by Gemini and Claude models) was used as an AI coding and research assistant during this project to:
- Query the official Hi Knowledge dataset (`Biology_v1.json`, `Hi-K_Biotic_resistance.xlsx`) and OpenAlex / NCBI PubMed Central APIs to screen open-access freshwater publications.
- Assist in structuring the H–O–C–E JSON extraction, writing Python reproducibility scripts, implementing the React/TypeScript/Tailwind/D3 frontend components, writing Vitest data-integrity tests, and verifying the rendered UI in a browser.
- All scientific claims, verbatim quotes, table/figure statistics, and raw supplementary numbers were extracted directly from the archived open-access publications and verified programmatically against the source files.
