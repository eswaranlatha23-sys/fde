"""Database: one function that opens a PostgreSQL connection using the settings in .env."""

import os
from pathlib import Path

import psycopg
from dotenv import load_dotenv
from psycopg.rows import dict_row

ENV_FILE = Path(__file__).parent / ".env"
load_dotenv(ENV_FILE)


def get_connection() -> psycopg.Connection:
    """Open a connection. Rows come back as dicts, and plain "invoices" means day4.invoices."""
    return psycopg.connect(
        host=os.environ["DB_HOST"],
        port=os.environ["DB_PORT"],
        dbname=os.environ["DB_NAME"],
        user=os.environ["DB_USER"],
        password=os.environ["DB_PASSWORD"],
        connect_timeout=5,
        options="-c search_path=day4",
        row_factory=dict_row,
    )
