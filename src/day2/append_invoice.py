import csv
from pathlib import Path

# Relative path, resolved against this file's folder (src/day2/)
INVOICES_CSV = Path(__file__).parent / "data" / "invoices.csv"


def read_all(csv_path: Path = INVOICES_CSV) -> tuple[list[str], list[dict]]:
    """Read every record from the CSV. Returns (column names, rows)."""
    with open(csv_path, newline="", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        rows = list(reader)
        return list(reader.fieldnames or []), rows


def next_invoice_id(rows: list[dict]) -> str:
    """Work out the next invoice id, e.g. INV-1017 -> INV-1018."""
    numbers = []
    for row in rows:
        try:
            numbers.append(int(row["invoice_id"].split("-")[1]))
        except (KeyError, IndexError, ValueError, AttributeError):
            continue  # ignore malformed ids
    return f"INV-{max(numbers, default=1000) + 1}"


def append_record(new_record: dict, csv_path: Path = INVOICES_CSV) -> None:
    """Read all existing records, then add new_record at the end of the CSV."""
    # 1. Read all the values
    fieldnames, rows = read_all(csv_path)
    print(f"Existing records: {len(rows)}")
    for row in rows:
        print(row)

    # Validate the new record against the CSV columns
    missing = [col for col in fieldnames if col not in new_record]
    extra = [col for col in new_record if col not in fieldnames]
    if missing or extra:
        raise ValueError(f"Record does not match CSV columns. Missing: {missing}, unexpected: {extra}")

    if any(row["invoice_id"] == new_record["invoice_id"] for row in rows):
        raise ValueError(f"Invoice {new_record['invoice_id']} already exists")

    # Make sure the file ends with a newline so the new row starts on its own line
    with open(csv_path, "rb") as f:
        f.seek(0, 2)  # jump to end of file
        needs_newline = False
        if f.tell() > 0:
            f.seek(-1, 2)  # step back one byte
            needs_newline = f.read(1) not in (b"\n", b"\r")

    # 2. Add the new record at the end of the existing file
    with open(csv_path, "a", newline="", encoding="utf-8") as f:
        if needs_newline:
            f.write("\n")
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writerow(new_record)

    print(f"\nAppended: {new_record}")
    print(f"Total records now: {len(rows) + 1}")


if __name__ == "__main__":
    _, existing = read_all()
    record = {
        "invoice_id": next_invoice_id(existing),
        "customer": "Bluestone Supplies",
        "invoice_date": "2026-12-06",
        "due_date": "2027-01-05",
        "amount": "54300.00",
        "status": "Unpaid",
    }
    append_record(record)
