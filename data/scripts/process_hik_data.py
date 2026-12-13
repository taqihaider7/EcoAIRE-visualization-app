"""Reproduce the Hi Knowledge Biotic Resistance summary used by the web app.

Inputs (archived verbatim from https://v2020.hi-knowledge.org/invasion-biology/):
  data/raw/Biology_v1.json             - 12-hypothesis network (nodes + links)
  data/raw/Hi-K_Biotic_resistance.xlsx - expert-annotated evidence workbook

Output:
  data/processed/hik_br_summary.json   - counts + the freshwater study records
  src/data/hik_br_summary.json         - same file, bundled into the app

Uses only the Python standard library (no pip installs needed).
Run from the repository root:  python data/scripts/process_hik_data.py
"""
from __future__ import annotations

import json
import zipfile
import xml.etree.ElementTree as ET
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
RAW = ROOT / "data" / "raw"
NS = "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}"

# Column indices in sheet "Relevant papers" (header row = 3rd row of the sheet)
COL = {
    "authors": 0, "year": 1, "title": 2, "journal": 3, "verdict": 4,
    "biodiversity_measure": 5, "susceptibility_measure": 6, "species": 23,
    "habitat": 31, "evidence_type": 32, "design": 33, "setting": 34,
}
TAXA_COLS = range(7, 23)
CONTINENT_COLS = range(24, 31)


def col_index(ref: str) -> int:
    idx = 0
    for ch in ref:
        if ch.isalpha():
            idx = idx * 26 + (ord(ch.upper()) - ord("A") + 1)
    return idx - 1


def read_sheet(path: Path, sheet: str = "xl/worksheets/sheet1.xml") -> tuple[list[list[str]], list[int]]:
    """Return (rows, excel_row_numbers) so records can cite the real spreadsheet row."""
    with zipfile.ZipFile(path) as zf:
        strings = [
            "".join(t.text or "" for t in si.iter(f"{NS}t"))
            for si in ET.fromstring(zf.read("xl/sharedStrings.xml")).findall(f"{NS}si")
        ]
        root = ET.fromstring(zf.read(sheet))
    rows: list[list[str]] = []
    numbers: list[int] = []
    for row in root.findall(f".//{NS}row"):
        numbers.append(int(row.attrib.get("r", len(numbers) + 1)))
        cells: dict[int, str] = {}
        for c in row.findall(f"{NS}c"):
            v = c.find(f"{NS}v")
            if v is None:
                val = ""
            elif c.attrib.get("t") == "s":
                val = strings[int(v.text)]
            else:
                val = v.text or ""
            cells[col_index(c.attrib["r"])] = " ".join(val.split())
        width = max(cells) + 1 if cells else 0
        rows.append([cells.get(i, "") for i in range(width)])
    return rows, numbers


def get(row: list[str], key: str) -> str:
    i = COL[key]
    return row[i] if i < len(row) else ""


def counter_dict(c: Counter) -> dict[str, int]:
    return {k: v for k, v in c.most_common() if k}


def main() -> None:
    network = json.loads((RAW / "Biology_v1.json").read_text(encoding="utf-8"))
    rows, row_numbers = read_sheet(RAW / "Hi-K_Biotic_resistance.xlsx")
    header_sub, header = rows[1], rows[2]

    tests = []
    for excel_row, r in zip(row_numbers[3:], rows[3:]):
        if len(r) > COL["verdict"] and r[0] and get(r, "verdict"):
            tests.append((excel_row, r))

    def summarise(subset):
        return {
            "n": len(subset),
            "verdict": counter_dict(Counter(get(r, "verdict") for _, r in subset)),
            "design": counter_dict(Counter(get(r, "design") for _, r in subset)),
            "design_x_verdict": [
                {"design": d, "verdict": v, "n": n}
                for (d, v), n in Counter((get(r, "design"), get(r, "verdict")) for _, r in subset).most_common()
            ],
            "biodiversity_measure": counter_dict(Counter(get(r, "biodiversity_measure") for _, r in subset)),
            "susceptibility_measure": counter_dict(Counter(get(r, "susceptibility_measure") for _, r in subset)),
            "habitat": counter_dict(Counter(get(r, "habitat") for _, r in subset)),
            "setting": counter_dict(Counter(get(r, "setting") for _, r in subset)),
        }

    freshwater = [(i, r) for i, r in tests if "freshwater" in get(r, "habitat").lower()]

    def taxa(r):
        return [header[i] for i in TAXA_COLS if i < len(r) and r[i]]

    def continents(r):
        return [header[i] for i in CONTINENT_COLS if i < len(r) and r[i]]

    records = [
        {
            "excelRow": i,
            "authors": get(r, "authors"),
            "year": get(r, "year"),
            "title": get(r, "title"),
            "journal": get(r, "journal"),
            "verdict": get(r, "verdict"),
            "biodiversityMeasure": get(r, "biodiversity_measure"),
            "susceptibilityMeasure": get(r, "susceptibility_measure"),
            "taxa": taxa(r),
            "continents": continents(r),
            "habitat": get(r, "habitat"),
            "design": get(r, "design"),
            "setting": get(r, "setting"),
        }
        for i, r in freshwater
    ]

    summary = {
        "source": {
            "network": "https://v2020.hi-knowledge.org/invasion-biology/json/Biology_v1.json",
            "workbook": "https://v2020.hi-knowledge.org/invasion-biology/excel/Hi-K_Biotic_resistance.xlsx",
            "sheet": "Relevant papers",
            "columns": {k: f"{header_sub[v] if v < len(header_sub) else ''} :: {header[v]}".strip(" :") for k, v in COL.items()},
        },
        "network": {
            "nodes": [
                {k: n[k] for k in ("id", "name", "n1", "n2", "n3", "x", "y", "excel_filename")}
                for n in network["nodes"]
            ],
            "links": network["links"],
            "note": "n1/n2/n3 = number of supporting / undecided / questioning studies as displayed in the Hi Knowledge network.",
        },
        "all": summarise(tests),
        "freshwater": summarise(freshwater),
        "freshwaterStudies": records,
    }

    out = json.dumps(summary, indent=2, ensure_ascii=False)
    for target in (ROOT / "data" / "processed" / "hik_br_summary.json", ROOT / "src" / "data" / "hik_br_summary.json"):
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(out + "\n", encoding="utf-8")
        print(f"wrote {target.relative_to(ROOT)}")
    print(f"tests: {summary['all']['n']}  verdicts: {summary['all']['verdict']}")
    print(f"freshwater: {summary['freshwater']['n']}  verdicts: {summary['freshwater']['verdict']}")


if __name__ == "__main__":
    main()
