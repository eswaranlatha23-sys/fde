"""Repository: the only file that talks to the database (was the JSON file in day4).

Each function runs one SQL statement. Values are always passed separately with %s,
never put into the SQL text, so they can't break the query (no SQL injection).
"""

from typing import Optional

from database import get_connection

COLUMNS = "invoice_id, vendor, amount, status, approval"


def get_all() -> list[dict]:
    with get_connection() as conn:
        return conn.execute(f"SELECT {COLUMNS} FROM invoices ORDER BY invoice_id").fetchall()


def get_by_id(invoice_id: str) -> Optional[dict]:
    """The invoice, or None if there is no row with this id."""
    with get_connection() as conn:
        return conn.execute(
            f"SELECT {COLUMNS} FROM invoices WHERE invoice_id = %s", (invoice_id,)
        ).fetchone()


def insert(invoice: dict) -> dict:
    """Add a row and return it as saved."""
    with get_connection() as conn:  # commits when the block ends without an error
        return conn.execute(
            f"INSERT INTO invoices ({COLUMNS}) "
            "VALUES (%(invoice_id)s, %(vendor)s, %(amount)s, %(status)s, %(approval)s) "
            f"RETURNING {COLUMNS}",
            invoice,
        ).fetchone()


def update(invoice_id: str, invoice: dict) -> Optional[dict]:
    """Replace every field except the id. Returns the new row, or None if the id doesn't exist."""
    with get_connection() as conn:
        return conn.execute(
            "UPDATE invoices "
            "SET vendor = %(vendor)s, amount = %(amount)s, status = %(status)s, approval = %(approval)s "
            "WHERE invoice_id = %(invoice_id)s "
            f"RETURNING {COLUMNS}",
            {**invoice, "invoice_id": invoice_id},
        ).fetchone()


def delete(invoice_id: str) -> Optional[dict]:
    """Remove the row. Returns the deleted row, or None if the id doesn't exist."""
    with get_connection() as conn:
        return conn.execute(
            f"DELETE FROM invoices WHERE invoice_id = %s RETURNING {COLUMNS}", (invoice_id,)
        ).fetchone()
