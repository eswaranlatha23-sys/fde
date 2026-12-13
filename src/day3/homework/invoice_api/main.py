"""Waiter: takes the request, asks the chef and the storekeeper, replies. Never opens a file.

Run from this folder (invoice_api/):
    uvicorn main:app --reload
Then open http://127.0.0.1:8000/docs
"""

from typing import Literal, Optional

from fastapi import FastAPI, HTTPException

import repository
import service
from models import Invoice

app = FastAPI(title="Invoice API - Day 3 Homework")

Approval = Literal["INVALID", "FINANCE_REVIEW", "MANAGER_REVIEW", "STANDARD"]


@app.get("/invoices")
def list_invoices(approval: Optional[Approval] = None) -> list[dict]:
    invoices = repository.load_invoices()
    if approval:
        invoices = service.filter_by_approval(invoices, approval)
    return [service.with_approval(invoice) for invoice in invoices]


@app.get("/invoices/{invoice_id}")
def get_invoice(invoice_id: int) -> dict:
    invoice = service.find_invoice(repository.load_invoices(), invoice_id)
    if invoice is None:
        raise HTTPException(status_code=404, detail=f"Invoice {invoice_id} not found")
    return service.with_approval(invoice)


@app.post("/invoices")
def create_invoice(invoice: Invoice) -> dict:
    invoices = repository.load_invoices()
    if service.find_invoice(invoices, invoice.id) is not None:
        raise HTTPException(status_code=400, detail=f"Invoice {invoice.id} already exists")
    new_invoice = invoice.model_dump()
    invoices.append(new_invoice)
    repository.save_invoices(invoices)
    return service.with_approval(new_invoice)


@app.delete("/invoices/{invoice_id}")
def delete_invoice(invoice_id: int) -> dict:
    invoices = repository.load_invoices()
    invoice = service.find_invoice(invoices, invoice_id)
    if invoice is None:
        raise HTTPException(status_code=404, detail=f"Invoice {invoice_id} not found")
    invoices.remove(invoice)
    repository.save_invoices(invoices)
    return {"detail": f"Invoice {invoice_id} deleted", "invoice": invoice}


@app.get("/summary")
def summary() -> dict[str, int]:
    return service.summarize(repository.load_invoices())
