"""Problem 3: Change JSON values into different (wrong) formats and confirm the errors.

Steps:
  1. Take a valid invoice from invoices.json and check it passes.
  2. Make copies with one value changed to a wrong format, save them to invoices_bad_format.json.
  3. Read that file back and validate each record: every one should show an error.
  4. Bonus: show the error you get when the JSON text itself is broken.
"""

import json
from datetime import date
from pathlib import Path
from typing import Literal

from pydantic import BaseModel, Field, ValidationError

DATA_DIR = Path(__file__).parent / "data"
JSON_FILE = DATA_DIR / "invoices.json"
BAD_JSON_FILE = DATA_DIR / "invoices_bad_format.json"


class Invoice(BaseModel):
    """The format every invoice must follow."""

    invoice_id: str = Field(pattern=r"^INV-\d+$")
    customer: str = Field(min_length=1)
    invoice_date: date
    due_date: date
    amount: float = Field(gt=0)
    status: Literal["Paid", "Unpaid", "Overdue"]


def validate(record: dict) -> None:
    """Print OK, or each error found in the record."""
    try:
        Invoice(**record)
        print("  OK - valid")
    except ValidationError as e:
        for error in e.errors():
            field = ".".join(str(part) for part in error["loc"])
            print(f"  ERROR - {field}: {error['msg']} (got {error.get('input')!r})")


def main():
    with open(JSON_FILE, encoding="utf-8") as f:
        invoices = json.load(f)
    good = invoices[0]

    print("1. Original record")
    print(f"  {good}")
    validate(good)

    # Each change: (what we changed, the changed record)
    changes = [
        ("amount as words", {**good, "amount": "twelve thousand"}),
        ("amount negative", {**good, "amount": -500}),
        ("date as DD-MM-YYYY", {**good, "invoice_date": "01-11-2026"}),
        ("date with slashes", {**good, "due_date": "2026/12/01"}),
        ("impossible date", {**good, "due_date": "2026-02-30"}),
        ("status not allowed", {**good, "status": "Done"}),
        ("status lowercase", {**good, "status": "paid"}),
        ("id without INV-", {**good, "invoice_id": "1001"}),
        ("customer empty", {**good, "customer": ""}),
        ("customer missing", {k: v for k, v in good.items() if k != "customer"}),
    ]

    # Save the changed records to a new JSON file, then read them back.
    with open(BAD_JSON_FILE, "w", encoding="utf-8") as f:
        json.dump([{"change": name, "record": record} for name, record in changes], f, indent=2)
    with open(BAD_JSON_FILE, encoding="utf-8") as f:
        bad_records = json.load(f)

    print(f"\n2. Changed records (saved to {BAD_JSON_FILE.name})")
    for item in bad_records:
        print(f"\n- {item['change']}")
        validate(item["record"])

    print("\n3. Broken JSON text")
    broken_texts = {
        "single quotes": "{'invoice_id': 'INV-1001'}",
        "trailing comma": '{"invoice_id": "INV-1001",}',
        "missing closing brace": '{"invoice_id": "INV-1001"',
    }
    for name, text in broken_texts.items():
        try:
            json.loads(text)
        except json.JSONDecodeError as e:
            print(f"- {name}: ERROR - {e}")


if __name__ == "__main__":
    main()
