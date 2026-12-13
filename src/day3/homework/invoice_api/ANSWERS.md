# Day 3 Homework: Answers

## 1. Why does `main.py` not call `open()` directly?

`main.py` is the waiter: its only job is to take the request, hand the work to the right file and send back the reply. File access belongs to `repository.py`, so if the storage changes, the waiter never has to.

## 2. If the JSON file became a PostgreSQL database, which file would change? Which files would not?

Only `repository.py` would change: `load_invoices()` and `save_invoices()` would run SQL instead of reading and writing JSON. `models.py`, `service.py` and `main.py` would not change, because they never know where the data is stored.

## 3. Where did the missing-vendor rule go, in `models.py` or `service.py`? Why?

In `service.py`, inside `determine_approval()`. A missing vendor is still a valid invoice to store (invoice 7 is in the data); it just needs the approval `INVALID`. That is a business decision, which is the chef's job. If `models.py` rejected it, invoice 7 could never be saved or flagged.
