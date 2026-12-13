"""Step 3: connect to the database and query all invoice records."""

from connection import get_connection


def get_all_invoices() -> list[tuple]:
    with get_connection() as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT invoice_id, vendor, amount, status, approval FROM invoices ORDER BY invoice_id")
            return cur.fetchall()


def print_invoices():
    rows = get_all_invoices()
    print(f"{'invoice_id':<12}{'vendor':<20}{'amount':>12}  {'status':<10}{'approval'}")
    print("-" * 70)
    for invoice_id, vendor, amount, status, approval in rows:
        print(f"{invoice_id:<12}{vendor:<20}{amount:>12}  {status:<10}{approval}")
    print(f"\n{len(rows)} record(s)")


if __name__ == "__main__":
    print_invoices()
