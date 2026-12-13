"""Chef: applies the business rules. No file access and no FastAPI in this file."""

from typing import Optional

INVALID = "INVALID"
FINANCE_REVIEW = "FINANCE_REVIEW"
MANAGER_REVIEW = "MANAGER_REVIEW"
STANDARD = "STANDARD"
APPROVALS = [INVALID, FINANCE_REVIEW, MANAGER_REVIEW, STANDARD]


def determine_approval(invoice: dict) -> str:
    """Return the approval for one invoice. Rules are checked in this order."""
    vendor = invoice.get("vendor")
    if vendor is None or not str(vendor).strip():
        return INVALID
    if invoice["amount"] > 100000:
        return FINANCE_REVIEW
    if invoice["amount"] >= 25000:
        return MANAGER_REVIEW
    return STANDARD


def find_invoice(invoices: list[dict], invoice_id: int) -> Optional[dict]:
    """Return the invoice with this id, or None if there is none."""
    for invoice in invoices:
        if invoice["id"] == invoice_id:
            return invoice
    return None


def with_approval(invoice: dict) -> dict:
    """Return a copy of the invoice with its approval added."""
    return {**invoice, "approval": determine_approval(invoice)}


# Bonus
def filter_by_approval(invoices: list[dict], approval: str) -> list[dict]:
    return [invoice for invoice in invoices if determine_approval(invoice) == approval]


def summarize(invoices: list[dict]) -> dict[str, int]:
    """Count invoices per approval, including approvals with zero invoices."""
    counts = {approval: 0 for approval in APPROVALS}
    for invoice in invoices:
        counts[determine_approval(invoice)] += 1
    return counts
