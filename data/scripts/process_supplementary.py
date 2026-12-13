"""Process the supplementary datasets published with two of the focal papers.

Inputs (data/raw/supplementary/):
  leprieur2008_DatasetS1.xls        - Leprieur et al. 2008, PLoS Biol, Dataset S1
                                      (basin name, invasion level 1-3, river-mouth lon/lat; n = 1,055)
                                      https://doi.org/10.1371/journal.pbio.0060028.sd001
  cuthbert2018_rsos180339supp1.csv  - Cuthbert et al. 2018, R Soc Open Sci, functional-response data (Exp. 1)
  cuthbert2018_rsos180339supp2.csv  - Cuthbert et al. 2018, prey-switching data (Exp. 2)
                                      (both retrieved via the Europe PMC supplementaryFiles API for PMC6124139)

Outputs:
  data/processed/leprieur2008_basins.csv
  data/processed/supplementary_summary.json  (+ copy in src/data/ for the app)

Requires `xlrd` (pip install xlrd==2.0.1) only for reading the legacy .xls file; if xlrd is missing,
the script falls back to the already-converted data/processed/leprieur2008_basins.csv.
Run from the repository root:  python data/scripts/process_supplementary.py
"""
from __future__ import annotations

import csv
import json
import math
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SUPP = ROOT / "data" / "raw" / "supplementary"
PROCESSED = ROOT / "data" / "processed"
# Level 0 occurs once in Dataset S1 (Chott El Hodna, an endorheic basin) and is not defined in the paper.
LEVELS = {0: "unclassified", 1: "0–5 %", 2: "5–25 %", 3: "25–95 %"}
# Counts printed in the Fig. 2 caption of the paper (for transparency; Dataset S1 differs slightly).
FIG2_CAPTION_COUNTS = {"0–5 %": 544, "5–25 %": 240, "25–95 %": 271}


def load_basins() -> list[dict]:
    csv_path = PROCESSED / "leprieur2008_basins.csv"
    try:
        import xlrd  # type: ignore

        sheet = xlrd.open_workbook(str(SUPP / "leprieur2008_DatasetS1.xls")).sheet_by_index(0)
        basins = [
            {"name": str(r[0]).strip(), "level": int(r[1]), "lon": float(r[2]), "lat": float(r[3])}
            for r in (sheet.row_values(i) for i in range(1, sheet.nrows))
            if str(r[0]).strip()
        ]
        with csv_path.open("w", newline="", encoding="utf-8") as fh:
            w = csv.DictWriter(fh, fieldnames=["name", "level", "lon", "lat"])
            w.writeheader()
            w.writerows(basins)
        print(f"wrote {csv_path.relative_to(ROOT)}")
    except ImportError:
        print("xlrd not installed - using existing", csv_path.relative_to(ROOT))
        with csv_path.open(encoding="utf-8") as fh:
            basins = [
                {"name": r["name"], "level": int(r["level"]), "lon": float(r["lon"]), "lat": float(r["lat"])}
                for r in csv.DictReader(fh)
            ]
    return basins


def mean_se(values: list[float]) -> tuple[float, float]:
    n = len(values)
    m = sum(values) / n
    if n < 2:
        return m, 0.0
    sd = math.sqrt(sum((v - m) ** 2 for v in values) / (n - 1))
    return m, sd / math.sqrt(n)


def main() -> None:
    PROCESSED.mkdir(parents=True, exist_ok=True)
    basins = load_basins()
    level_counts = {LEVELS[k]: sum(1 for b in basins if b["level"] == k) for k in LEVELS}

    # --- Cuthbert Exp. 1: functional responses (raw replicates + per-density means)
    fr_raw = []
    with (SUPP / "cuthbert2018_rsos180339supp1.csv").open(encoding="utf-8") as fh:
        for r in csv.DictReader(fh):
            fr_raw.append({
                "prey": "Baetis rhodani" if r["prey"] == "mayfly" else "Crangonyx pseudogracilis",
                "status": "native" if r["prey"] == "mayfly" else "invasive",
                "replicate": int(r["replicate"]),
                "density": int(r["suppl"]),
                "eaten": int(r["eaten"]),
            })
    groups: dict[tuple[str, int], list[int]] = defaultdict(list)
    for p in fr_raw:
        groups[(p["status"], p["density"])].append(p["eaten"])
    fr_means = [
        {"status": s, "density": d, "mean": round(mean_se(v)[0], 3), "se": round(mean_se(v)[1], 3), "n": len(v)}
        for (s, d), v in sorted(groups.items())
    ]

    # --- Cuthbert Exp. 2: prey switching (proportion of native prey in diet vs. supplied)
    sw_groups: dict[tuple[int, int], list[float]] = defaultdict(list)
    with (SUPP / "cuthbert2018_rsos180339supp2.csv").open(encoding="utf-8") as fh:
        for r in csv.DictReader(fh):
            m_s, m_e = int(r["mayfly_suppl"]), int(r["mayfly_eaten"])
            c_s, c_e = int(r["cran_suppl"]), int(r["cran_eaten"])
            total = m_e + c_e
            if total > 0:
                sw_groups[(m_s, c_s)].append(m_e / total)
    switching = []
    for (m_s, c_s), props in sorted(sw_groups.items(), key=lambda kv: kv[0][0]):
        m, se = mean_se(props)
        switching.append({
            "ratio": f"{m_s} : {c_s}",
            "proportionNativeSupplied": round(m_s / (m_s + c_s), 4),
            "proportionNativeEaten": round(m, 4),
            "se": round(se, 4),
            "n": len(props),
        })

    summary = {
        "leprieur2008": {
            "source": "Leprieur et al. 2008, PLoS Biology, Dataset S1 (doi:10.1371/journal.pbio.0060028.sd001)",
            "levels": LEVELS,
            "levelCounts": level_counts,
            "fig2CaptionCounts": FIG2_CAPTION_COUNTS,
            "countNote": "Level counts computed from Dataset S1 differ slightly from those printed in the Fig. 2 caption; one basin is coded 0 (unclassified). Both are shown unaltered.",
            "basins": [[b["lon"], b["lat"], b["level"], b["name"]] for b in basins],
            "basinColumns": ["lon", "lat", "level", "name"],
        },
        "cuthbert2018": {
            "source": "Cuthbert et al. 2018, R. Soc. Open Sci., supplementary files rsos180339supp1.csv / supp2.csv (PMC6124139)",
            "frRaw": fr_raw,
            "frMeans": fr_means,
            "switching": switching,
            "note": "Proportion of native prey in diet = mayfly eaten / (mayfly + Crangonyx eaten) per replicate; mean ± SE across replicates (replicates with zero total consumption are excluded).",
        },
    }
    out = json.dumps(summary, ensure_ascii=False, separators=(",", ":"))
    for target in (PROCESSED / "supplementary_summary.json", ROOT / "src" / "data" / "supplementary_summary.json"):
        target.write_text(out + "\n", encoding="utf-8")
        print(f"wrote {target.relative_to(ROOT)}")
    print("basins:", len(basins), level_counts)
    print("switching:", [(s["ratio"], s["proportionNativeEaten"]) for s in switching])


if __name__ == "__main__":
    main()
