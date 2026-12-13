"""Problem 2: Read the JSON file and print the records in reverse order."""

import json
from pathlib import Path

JSON_FILE = Path(__file__).parent / "data" / "invoices.json"


def read_json_reverse():
    with open(JSON_FILE, encoding="utf-8") as f:
        invoices = json.load(f)

    for invoice in reversed(invoices):  # last record first
        print(invoice)

    print(f"\nTotal records: {len(invoices)}")


if __name__ == "__main__":
    read_json_reverse()
