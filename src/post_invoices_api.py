"""POST new invoices to a FastAPI endpoint and save them in a CSV.

Run from the project root:
    uvicorn src.post_invoices_api:app --reload
Then open http://127.0.0.1:8000/docs and try POST /invoices.
"""

import csv
from pathlib import Path

from fastapi import FastAPI
from pydantic import BaseModel

CSV_FILE = Path(__file__).parent / "day2" / "data" / "invoices.csv"
COLUMNS = ["invoice_id", "customer", "invoice_date", "due_date", "amount", "status"]

app = FastAPI()


class Invoice(BaseModel):
    invoice_id: str
    customer: str
    invoice_date: str
    due_date: str
    amount: float
    status: str


@app.post("/invoices")
def add_invoices(invoices: list[Invoice]):
    """Add the new invoices to the end of the CSV."""
    rows = [invoice.model_dump() for invoice in invoices]

    with open(CSV_FILE, "a", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=COLUMNS)
        writer.writerows(rows)

    return {"added": len(rows), "invoices": rows}
