"""API layer: FastAPI endpoints that call the service layer.

Run from this folder (src/day3/invoice_api):
    uvicorn main:app --reload
Then open http://127.0.0.1:8000/docs
"""

from fastapi import FastAPI, HTTPException

import service
from models import Address, Invoice

app = FastAPI(title="Invoice API - Day 3")


# Activity 3
@app.get("/invoices/{invoice_id}/address", response_model=Address)
def get_address_by_invoice_id(invoice_id: str):
    try:
        return service.get_address_by_invoice_id(invoice_id)
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))
    except service.InvoiceNotFoundError as e:
        raise HTTPException(status_code=404, detail=str(e))


# Activity 4
@app.post("/invoices", response_model=Invoice, status_code=201)
def create_invoice(invoice: Invoice):
    try:
        return service.create_invoice(invoice)
    except service.DuplicateInvoiceError as e:
        raise HTTPException(status_code=409, detail=str(e))
