"""Connect to PostgreSQL using the settings in day4postgres/.env."""

import os
from pathlib import Path

import psycopg
from dotenv import load_dotenv

ENV_FILE = Path(__file__).parent.parent / ".env"
SCHEMA = "day4"


def get_connection() -> psycopg.Connection:
    """Open a connection. Plain "invoices" in SQL means day4.invoices."""
    if not ENV_FILE.exists():
        raise SystemExit(f".env not found at {ENV_FILE}. Copy .env.example to .env and fill it in.")
    load_dotenv(ENV_FILE)
    return psycopg.connect(
        host=os.environ["DB_HOST"],
        port=os.environ["DB_PORT"],
        dbname=os.environ["DB_NAME"],
        user=os.environ["DB_USER"],
        password=os.environ["DB_PASSWORD"],
        connect_timeout=5,
        options=f"-c search_path={SCHEMA}",
    )
