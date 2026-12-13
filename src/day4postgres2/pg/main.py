"""API: FastAPI endpoints. Takes the request, calls the service, sends the reply.

Run from this folder (src/day4postgres2/pg):
    uvicorn main:app --reload
Then open http://127.0.0.1:8000/docs
"""

from fastapi import FastAPI, HTTPException

import services
from models import Invoice, InvoiceOut, InvoiceUpdate

app = FastAPI(title="Invoice API - Day 4 (PostgreSQL)")


@app.get("/invoices", response_model=list[InvoiceOut])
def list_invoices():
    return services.get_all_invoices()


@app.get("/invoices/{invoice_id}", response_model=InvoiceOut)
def get_invoice(invoice_id: str):
    try:
        return services.get_invoice(invoice_id)
    except services.InvoiceNotFoundError as e:
        raise HTTPException(status_code=404, detail=str(e))


@app.post("/invoices", response_model=InvoiceOut, status_code=201)
def create_invoice(invoice: Invoice):
    try:
        return services.create_invoice(invoice)
    except services.DuplicateInvoiceError as e:
        raise HTTPException(status_code=409, detail=str(e))


@app.put("/invoices/{invoice_id}", response_model=InvoiceOut)
def update_invoice(invoice_id: str, invoice: InvoiceUpdate):
    try:
        return services.update_invoice(invoice_id, invoice)
    except services.InvoiceNotFoundError as e:
        raise HTTPException(status_code=404, detail=str(e))


@app.delete("/invoices/{invoice_id}")
def delete_invoice(invoice_id: str):
    try:
        deleted = services.delete_invoice(invoice_id)
    except services.InvoiceNotFoundError as e:
        raise HTTPException(status_code=404, detail=str(e))
    return {"detail": f"Invoice {invoice_id} deleted", "invoice": InvoiceOut(**deleted).model_dump(mode="json")}
