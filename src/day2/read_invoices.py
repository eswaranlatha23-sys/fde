import csv
from pathlib import Path

# Relative path to the CSV, resolved against this file's folder (src/day2/)
# so the script works no matter which directory it is run from.
BASE_DIR = Path(__file__).parent
INVOICES_CSV = BASE_DIR / "data" / "invoices.csv"


def load_invoices(csv_path: Path = INVOICES_CSV) -> list[dict]:
    """Read the invoices CSV and return every record as a list of dicts."""
    with open(csv_path, newline="", encoding="utf-8") as f:
        return list(csv.DictReader(f))


def read_invoices(csv_path: Path = INVOICES_CSV) -> None:
    """Read the invoices CSV and print every record."""
    records = load_invoices(csv_path)
    for record in records:
        print(record)
    print(f"\nTotal records: {len(records)}")


if __name__ == "__main__":
    read_invoices()
