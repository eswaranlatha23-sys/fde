"""Repository: the only file that reads and writes data/invoices.json."""

import json
from pathlib import Path

DATA_FILE = Path(__file__).parent / "data" / "invoices.json"


def load_invoices() -> list[dict]:
    """Return every invoice, or [] if the file does not exist."""
    if not DATA_FILE.exists():
        return []
    with open(DATA_FILE, encoding="utf-8") as f:
        return json.load(f)


def save_invoices(invoices: list[dict]) -> None:
    """Write the whole list back to the file."""
    DATA_FILE.parent.mkdir(parents=True, exist_ok=True)
    with open(DATA_FILE, "w", encoding="utf-8") as f:
        json.dump(invoices, f, indent=2)
