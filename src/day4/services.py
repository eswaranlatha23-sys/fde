"""Services: the business logic. Uses the repository for data, never opens files itself."""

from typing import Optional

import repository
from models import Invoice, InvoiceUpdate


class InvoiceNotFoundError(Exception):
    pass


class DuplicateInvoiceError(Exception):
    pass


def find_index(invoices: list[dict], invoice_id: int) -> Optional[int]:
    """Position of the invoice in the list, or None if it is not there."""
    for index, invoice in enumerate(invoices):
        if invoice["id"] == invoice_id:
            return index
    return None


def get_all_invoices() -> list[dict]:
    return repository.load_invoices()


def get_invoice(invoice_id: int) -> dict:
    invoices = repository.load_invoices()
    index = find_index(invoices, invoice_id)
    if index is None:
        raise InvoiceNotFoundError(f"Invoice {invoice_id} not found")
    return invoices[index]


def create_invoice(invoice: Invoice) -> dict:
    """POST: add a new invoice to the end of the JSON file."""
    invoices = repository.load_invoices()
    if find_index(invoices, invoice.id) is not None:
        raise DuplicateInvoiceError(f"Invoice {invoice.id} already exists")
    new_invoice = {"id": invoice.id, **invoice.model_dump(exclude={"id"})}  # keep "id" first in the JSON
    invoices.append(new_invoice)
    repository.save_invoices(invoices)
    return new_invoice


def update_invoice(invoice_id: int, changes: InvoiceUpdate) -> dict:
    """PUT: replace every field of an existing invoice. The id stays the same."""
    invoices = repository.load_invoices()
    index = find_index(invoices, invoice_id)
    if index is None:
        raise InvoiceNotFoundError(f"Invoice {invoice_id} not found")
    invoices[index] = {"id": invoice_id, **changes.model_dump()}
    repository.save_invoices(invoices)
    return invoices[index]


def delete_invoice(invoice_id: int) -> dict:
    """DELETE: remove the invoice and save the file."""
    invoices = repository.load_invoices()
    index = find_index(invoices, invoice_id)
    if index is None:
        raise InvoiceNotFoundError(f"Invoice {invoice_id} not found")
    deleted = invoices.pop(index)
    repository.save_invoices(invoices)
    return deleted
