"""Step 4: insert a new invoice, then query the table to confirm it worked.

Run:
    python db/insert_invoice.py                              (inserts the sample INV-102)
    python db/insert_invoice.py INV-103 "Delta Corp" 120000  (your own values)
"""

import sys
from decimal import Decimal

import psycopg

from connection import get_connection
from query_invoices import print_invoices


def determine_approval(vendor: str, amount: Decimal) -> str:
    """Same approval rules as the Day 3 homework."""
    if not vendor.strip():
        return "INVALID"
    if amount > 100000:
        return "FINANCE_REVIEW"
    if amount >= 25000:
        return "MANAGER_REVIEW"
    return "STANDARD"


def insert_invoice(invoice_id: str, vendor: str, amount: Decimal, status: str = "PENDING") -> tuple:
    approval = determine_approval(vendor, amount)
    with get_connection() as conn:  # commits automatically when the block ends without an error
        with conn.cursor() as cur:
            cur.execute(
                "INSERT INTO invoices (invoice_id, vendor, amount, status, approval) "
                "VALUES (%s, %s, %s, %s, %s) "
                "RETURNING invoice_id, vendor, amount, status, approval",
                (invoice_id, vendor, amount, status, approval),
            )
            return cur.fetchone()  # works because of RETURNING


if __name__ == "__main__":
    if len(sys.argv) == 4:
        new = (sys.argv[1], sys.argv[2], Decimal(sys.argv[3]))
    else:
        new = ("INV-103", "XYZ Corp", Decimal("142500.00"))

    try:
        inserted = insert_invoice(*new)
    except psycopg.errors.UniqueViolation:
        sys.exit(f"Not inserted: {new[0]} already exists (invoice_id is the PRIMARY KEY).")

    print(f"Inserted: {inserted}\n")
    print("Records in the table now:")
    print_invoices()
