-- Week 2 local database setup. Run as the postgres superuser via run_setup.ps1.
-- Safe to run more than once. The fde_user password comes from .env (psql variable fde_pw).
\set ON_ERROR_STOP on

-- 1. Application user (create if missing, then always sync its password with .env)
SELECT format('CREATE ROLE fde_user LOGIN PASSWORD %L', :'fde_pw')
WHERE NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'fde_user') \gexec
SELECT format('ALTER ROLE fde_user WITH LOGIN PASSWORD %L', :'fde_pw') \gexec

-- 2. Application database, owned by fde_user
SELECT 'CREATE DATABASE fde_db OWNER fde_user'
WHERE NOT EXISTS (SELECT 1 FROM pg_database WHERE datname = 'fde_db') \gexec

\connect fde_db

-- 3. Everything below is created as fde_user, so the app owns its tables
SET ROLE fde_user;

CREATE TABLE IF NOT EXISTS invoices (
    invoice_id     SERIAL PRIMARY KEY,
    invoice_number VARCHAR(20)   NOT NULL UNIQUE,
    customer_name  VARCHAR(100)  NOT NULL,
    customer_email VARCHAR(255)  NOT NULL,
    amount         NUMERIC(12,2) NOT NULL CHECK (amount > 0),
    status         VARCHAR(10)   NOT NULL DEFAULT 'Pending'
                   CHECK (status IN ('Pending', 'Paid', 'Overdue', 'Cancelled')),
    issue_date     DATE          NOT NULL DEFAULT CURRENT_DATE,
    due_date       DATE          NOT NULL,
    created_at     TIMESTAMPTZ   NOT NULL DEFAULT now(),
    CHECK (due_date >= issue_date)
);

-- 4. Sample rows (skipped if an invoice number already exists)
INSERT INTO invoices (invoice_number, customer_name, customer_email, amount, status, issue_date, due_date) VALUES
    ('INV-1001', 'Arun Kumar',   'arun@example.com',  12000.00, 'Paid',      '2026-11-01', '2026-11-15'),
    ('INV-1002', 'Meena Ravi',   'meena@example.com', 15000.00, 'Pending',   '2026-11-20', '2026-12-20'),
    ('INV-1003', 'Ravi Shankar', 'ravi@example.com',   8500.50, 'Overdue',   '2026-10-05', '2026-11-05'),
    ('INV-1004', 'Divya Nair',   'divya@example.com', 10000.00, 'Pending',   '2026-12-01', '2026-12-31'),
    ('INV-1005', 'Karthik S',    'karthik@example.com', 4200.75, 'Cancelled', '2026-09-12', '2026-10-12')
ON CONFLICT (invoice_number) DO NOTHING;

RESET ROLE;

SELECT current_database() AS database, count(*) AS invoice_rows FROM invoices;
