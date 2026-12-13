"""Service layer: business logic for invoices. Reads and writes invoices.json."""

import json
import re
from pathlib import Path

from models import INVOICE_ID_PATTERN, Address, Invoice

DATA_FILE = Path(__file__).parent / "invoices.json"


class InvoiceNotFoundError(Exception):
    pass


class DuplicateInvoiceError(Exception):
    pass


def load_invoices() -> list[Invoice]:
    with open(DATA_FILE, encoding="utf-8") as f:
        return [Invoice(**record) for record in json.load(f)]


def save_invoices(invoices: list[Invoice]) -> None:
    with open(DATA_FILE, "w", encoding="utf-8") as f:
        json.dump([invoice.model_dump(mode="json") for invoice in invoices], f, indent=2)


def validate_invoice_id(invoice_id: str) -> str:
    """Return the id in a standard form (trimmed, uppercase) or raise ValueError."""
    invoice_id = invoice_id.strip().upper()
    if not re.match(INVOICE_ID_PATTERN, invoice_id):
        raise ValueError(f"Invalid invoice id '{invoice_id}'. Expected format: INV-<number>, e.g. INV-102")
    return invoice_id


# Activity 3
def get_address_by_invoice_id(invoice_id: str) -> Address:
    invoice_id = validate_invoice_id(invoice_id)
    for invoice in load_invoices():
        if invoice.invoice_id == invoice_id:
            return invoice.address
    raise InvoiceNotFoundError(f"Invoice {invoice_id} not found")


# Activity 4
def create_invoice(invoice: Invoice) -> Invoice:
    invoice.invoice_id = validate_invoice_id(invoice.invoice_id)
    invoices = load_invoices()
    if any(existing.invoice_id == invoice.invoice_id for existing in invoices):
        raise DuplicateInvoiceError(f"Invoice {invoice.invoice_id} already exists")
    invoices.append(invoice)
    save_invoices(invoices)
    return invoice
