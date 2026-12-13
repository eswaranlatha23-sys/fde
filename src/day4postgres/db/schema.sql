-- Day 4 Assignment 2: the invoices table and its first record.
-- The table lives in its own schema "day4", because fde_db already has a
-- week 2 table called public.invoices with different columns.
-- Safe to run more than once.

CREATE SCHEMA IF NOT EXISTS day4;
SET search_path TO day4;

CREATE TABLE IF NOT EXISTS invoices (
    invoice_id VARCHAR(20) PRIMARY KEY,
    vendor VARCHAR(100) NOT NULL,
    amount NUMERIC(12, 2) NOT NULL,
    status VARCHAR(30) NOT NULL,
    approval VARCHAR(30) NOT NULL
);

INSERT INTO invoices (
    invoice_id, vendor, amount,
    status, approval
)
VALUES (
    'INV-101', 'ABC Ltd', 85000.00,
    'PENDING', 'MANAGER_REVIEW'
)
ON CONFLICT (invoice_id) DO NOTHING;
