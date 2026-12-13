"""Ready-for-class check: connect to fde_db as fde_user with Psycopg 3 using settings from .env."""

import os
import sys
from pathlib import Path

import psycopg
from dotenv import load_dotenv

HERE = Path(__file__).parent
if not (HERE / ".env").exists():
    sys.exit(".env not found next to check_db.py")
load_dotenv(HERE / ".env")

conninfo = {
    "host": os.environ["DB_HOST"],
    "port": os.environ["DB_PORT"],
    "dbname": os.environ["DB_NAME"],
    "user": os.environ["DB_USER"],
    "password": os.environ["DB_PASSWORD"],
}

with psycopg.connect(**conninfo, connect_timeout=5) as conn:
    with conn.cursor() as cur:
        cur.execute("SELECT version(), current_user, current_database()")
        version, user, db = cur.fetchone()
        print(f"Connected to {db} as {user}")
        print(version)

        cur.execute(
            "SELECT invoice_number, customer_name, amount, status, due_date "
            "FROM invoices ORDER BY invoice_id"
        )
        rows = cur.fetchall()
        print(f"\ninvoices: {len(rows)} rows")
        for number, name, amount, status, due in rows:
            print(f"  {number}  {name:<14} {amount:>10}  {status:<9}  due {due}")

print("\nPython connection succeeded.")
