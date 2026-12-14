"""Process the archived supplementary dataset published with Leprieur et al. (2008).

Input (data/raw/supplementary/):
  leprieur2008_DatasetS1.xls - Leprieur et al. 2008, PLoS Biol, Dataset S1
                               (basin name, invasion level 1-3, river-mouth lon/lat; n = 1,055)
                               https://doi.org/10.1371/journal.pbio.0060028.sd001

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


def main() -> None:
    PROCESSED.mkdir(parents=True, exist_ok=True)
    basins = load_basins()
    level_counts = {LEVELS[k]: sum(1 for b in basins if b["level"] == k) for k in LEVELS}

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
    }
    out = json.dumps(summary, ensure_ascii=False, separators=(",", ":"))
    for target in (PROCESSED / "supplementary_summary.json", ROOT / "src" / "data" / "supplementary_summary.json"):
        target.write_text(out + "\n", encoding="utf-8")
        print(f"wrote {target.relative_to(ROOT)}")
    print("basins:", len(basins), level_counts)


if __name__ == "__main__":
    main()
