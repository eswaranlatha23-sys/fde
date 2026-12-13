"""Storekeeper: the only file that reads and writes the JSON. No business rules here."""

import json
from pathlib import Path

# Found next to this file, so it works whichever folder uvicorn is started from.
DATA_FILE = Path(__file__).parent / "data" / "invoices.json"


def load_invoices() -> list[dict]:
    """Return every invoice as a list of dicts, or [] if the file does not exist."""
    if not DATA_FILE.exists():
        return []
    with open(DATA_FILE, encoding="utf-8") as f:
        return json.load(f)


def save_invoices(invoices: list[dict]) -> None:
    """Write the whole list back to the file."""
    DATA_FILE.parent.mkdir(parents=True, exist_ok=True)
    with open(DATA_FILE, "w", encoding="utf-8") as f:
        json.dump(invoices, f, indent=2)
