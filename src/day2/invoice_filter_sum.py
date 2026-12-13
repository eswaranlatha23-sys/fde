import csv
from pathlib import Path

# Relative path, resolved against this file's folder (src/day2/)
INVOICES_CSV = Path(__file__).parent / "data" / "invoices.csv"

AMOUNT_THRESHOLD = 50000


def sum_large_invoices_with_s(csv_path: Path = INVOICES_CSV) -> float:
    """Return the total amount of invoices where amount > 50000
    and the vendor (customer column) name contains the letter 's'.

    Rows with a blank or invalid amount/vendor are skipped.
    """
    total = 0.0

    try:
        with open(csv_path, newline="", encoding="utf-8") as f:
            reader = csv.DictReader(f)
            for line_no, row in enumerate(reader, start=2):  # line 1 is the header
                try:
                    vendor = (row.get("customer") or "").strip()
                    amount_text = (row.get("amount") or "").strip()

                    if not vendor or not amount_text:
                        raise ValueError("blank vendor or amount")

                    amount = float(amount_text)  # raises ValueError if invalid

                    if amount > AMOUNT_THRESHOLD and "s" in vendor.lower():
                        total += amount

                except ValueError as e:
                    print(f"Skipping line {line_no} ({row.get('invoice_id')}): {e}")

    except FileNotFoundError:
        print(f"File not found: {csv_path}")
    except csv.Error as e:
        print(f"Could not parse CSV: {e}")

    return total


if __name__ == "__main__":
    result = sum_large_invoices_with_s()
    print(f"\nTotal amount (amount > {AMOUNT_THRESHOLD}, vendor contains 's'): {result:,.2f}")
