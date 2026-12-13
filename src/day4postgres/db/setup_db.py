"""Step 2: create the day4 schema, the invoices table and the INV-101 record (runs schema.sql)."""

from pathlib import Path

from connection import get_connection

SCHEMA_FILE = Path(__file__).parent / "schema.sql"


def setup():
    with get_connection() as conn:
        conn.execute(SCHEMA_FILE.read_text(encoding="utf-8"))
        # Confirm the table exists
        found = conn.execute(
            "SELECT table_schema, table_name FROM information_schema.tables "
            "WHERE table_schema = 'day4' AND table_name = 'invoices'"
        ).fetchone()
    print(f"Table ready: {found[0]}.{found[1]}")


if __name__ == "__main__":
    setup()
