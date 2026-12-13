# Day 4 Assignment 2: PostgreSQL invoices

```
day4postgres/
  .env              database settings (not committed: copy .env.example)
  .env.example
  db/
    schema.sql          CREATE TABLE + first INSERT (INV-101)
    connection.py       get_connection(), reads .env
    setup_db.py         step 2: runs schema.sql
    query_invoices.py   step 3: connect and query all records
    insert_invoice.py   step 4: insert a record, then query to confirm
```

The table is in the **`day4` schema** of `fde_db`, because `fde_db` already has a week 2
`public.invoices` table with different columns. The connection sets `search_path=day4`,
so the Python code just says `invoices`.

## Run (from this folder)

```
python db/setup_db.py          # create the schema, the table and INV-101
python db/query_invoices.py    # list the records
python db/insert_invoice.py    # insert INV-102 and list again
python db/insert_invoice.py INV-103 "Delta Corp" 12000   # your own values
```

## See it in pgAdmin or DBeaver

`fde_db` → **Schemas** → **day4** → **Tables** → **invoices** (refresh with F5 if it doesn't show).
Right-click → View/Edit Data → All Rows.

In a query window, use the full name or set the schema first:

```sql
SELECT * FROM day4.invoices;

SET search_path TO day4;
SELECT * FROM invoices;
INSERT INTO invoices (invoice_id, vendor, amount, status, approval)
VALUES ('INV-104', 'Manual Co', 5000.00, 'PENDING', 'STANDARD');
```
