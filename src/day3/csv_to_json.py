"""Problem 1: Convert the invoices CSV to JSON, skipping the last row."""

import csv
import json
from pathlib import Path

CSV_FILE = Path(__file__).parent.parent / "day2" / "data" / "invoices.csv"
JSON_FILE = Path(__file__).parent / "data" / "invoices.json"


def csv_to_json():
    with open(CSV_FILE, newline="", encoding="utf-8") as f:
        rows = list(csv.DictReader(f))

    rows_to_save = rows[:-1]  # skip the last row only

    JSON_FILE.parent.mkdir(exist_ok=True)
    with open(JSON_FILE, "w", encoding="utf-8") as f:
        json.dump(rows_to_save, f, indent=2)

    print(f"Rows in CSV: {len(rows)}")
    print(f"Skipped last row: {rows[-1]['invoice_id']}")
    print(f"Saved {len(rows_to_save)} rows to {JSON_FILE}")


if __name__ == "__main__":
    csv_to_json()
