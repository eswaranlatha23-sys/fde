import csv
from pathlib import Path

CSV_PATH = Path(__file__).parent / "data" / "sample.csv"


def read_csv(path: Path) -> list[dict]:
    """Read a CSV file and return its rows as a list of dicts."""
    with open(path, newline="", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        rows = []
        for row in reader:
            row["id"] = int(row["id"])
            row["salary"] = int(row["salary"])
            rows.append(row)
    return rows


def main() -> None:
    rows = read_csv(CSV_PATH)

    print(f"Read {len(rows)} rows from {CSV_PATH.name}\n")
    print(f"{'ID':<4}{'Name':<10}{'Department':<14}{'Salary':>8}")
    print("-" * 36)
    for r in rows:
        print(f"{r['id']:<4}{r['name']:<10}{r['department']:<14}{r['salary']:>8,}")


if __name__ == "__main__":
    main()
