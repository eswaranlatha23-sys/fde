from fastapi import FastAPI, HTTPException

try:
    # Running from inside src/  (e.g. `uvicorn app:app`)
    from day2.read_invoices import load_invoices
except ImportError:
    # Running from the project root  (e.g. `uvicorn src.app:app`)
    from src.day2.read_invoices import load_invoices

app = FastAPI(title="FDE Week 1 API")


@app.get("/health")
def health():
    return {"status": "ready", "week": 1}


def get_invoices() -> list[dict]:
    """Read all invoices from the day2 package's data/invoices.csv."""
    try:
        return load_invoices()
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail="invoices.csv not found")


@app.get("/invoices")
def invoices():
    records = get_invoices()
    return {"count": len(records), "invoices": records}


@app.get("/invoices/{invoice_id}")
def invoice_by_id(invoice_id: str):
    """Return a single invoice by its id, e.g. /invoices/INV-1003 (case-insensitive)."""
    wanted = invoice_id.strip().upper()
    for record in get_invoices():
        if (record.get("invoice_id") or "").strip().upper() == wanted:
            return record
    raise HTTPException(status_code=404, detail=f"Invoice {invoice_id} not found")
