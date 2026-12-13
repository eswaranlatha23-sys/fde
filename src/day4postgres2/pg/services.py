"""Services: the business logic. Uses the repository for data, never touches the database itself."""

from decimal import Decimal

import repository
from models import Invoice, InvoiceUpdate


class InvoiceNotFoundError(Exception):
    pass


class DuplicateInvoiceError(Exception):
    pass


def determine_approval(vendor: str, amount: Decimal) -> str:
    """Approval rules from the Day 3 homework, checked in this order."""
    if not vendor.strip():
        return "INVALID"
    if amount > 100000:
        return "FINANCE_REVIEW"
    if amount >= 25000:
        return "MANAGER_REVIEW"
    return "STANDARD"


def get_all_invoices() -> list[dict]:
    return repository.get_all()


def get_invoice(invoice_id: str) -> dict:
    invoice = repository.get_by_id(invoice_id)
    if invoice is None:
        raise InvoiceNotFoundError(f"Invoice {invoice_id} not found")
    return invoice


def create_invoice(invoice: Invoice) -> dict:
    """POST: add a new invoice to the table."""
    if repository.get_by_id(invoice.invoice_id) is not None:
        raise DuplicateInvoiceError(f"Invoice {invoice.invoice_id} already exists")
    new_invoice = {**invoice.model_dump(), "approval": determine_approval(invoice.vendor, invoice.amount)}
    return repository.insert(new_invoice)


def update_invoice(invoice_id: str, changes: InvoiceUpdate) -> dict:
    """PUT: replace every field of an existing invoice. The id stays the same."""
    updated = {**changes.model_dump(), "approval": determine_approval(changes.vendor, changes.amount)}
    saved = repository.update(invoice_id, updated)
    if saved is None:
        raise InvoiceNotFoundError(f"Invoice {invoice_id} not found")
    return saved


def delete_invoice(invoice_id: str) -> dict:
    """DELETE: remove the invoice from the table."""
    deleted = repository.delete(invoice_id)
    if deleted is None:
        raise InvoiceNotFoundError(f"Invoice {invoice_id} not found")
    return deleted
