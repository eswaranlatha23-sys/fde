"""DELETE an invoice from the CSV using a FastAPI endpoint.

Run from the project root:
    uvicorn src.delete_invoice_api:app --reload
Then open http://127.0.0.1:8000/docs and try DELETE /invoices/{invoice_id}.
"""

import csv
from pathlib import Path

from fastapi import FastAPI, HTTPException

CSV_FILE = Path(__file__).parent / "day2" / "data" / "invoices.csv"
COLUMNS = ["invoice_id", "customer", "invoice_date", "due_date", "amount", "status"]

app = FastAPI()


@app.delete("/invoices/{invoice_id}", status_code=200)
def delete_invoice(invoice_id: str):
    """Remove the invoice with this id from the CSV."""
    with open(CSV_FILE, newline="", encoding="utf-8") as f:
        rows = list(csv.DictReader(f))

    keep = [row for row in rows if row["invoice_id"] != invoice_id]
    if len(keep) == len(rows):
        raise HTTPException(status_code=404, detail=f"Invoice {invoice_id} not found")

    with open(CSV_FILE, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=COLUMNS)
        writer.writeheader()
        writer.writerows(keep)

    return {"detail": f"Invoice {invoice_id} deleted"}
