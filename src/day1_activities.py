# Day 1 Classroom Activities
# Activity 1: Vendor spend report
# Activity 2: Approval queue

# ---------------------------------------------------------------
# The invoice data: a list of dictionaries
# ---------------------------------------------------------------
invoices = [
    {"id": "INV-101", "vendor": "ABC Ltd", "amount": 85000},
    {"id": "INV-102", "vendor": "XYZ Corp", "amount": 142500},
    {"id": "INV-103", "vendor": "ABC Ltd", "amount": 550000},
    {"id": "INV-104", "vendor": "Delta Ltd", "amount": 25000},
    {"id": "INV-105", "vendor": "XYZ Corp", "amount": 47500},
    {"id": "INV-106", "vendor": "ABC Ltd", "amount": 120000},
]


# ---------------------------------------------------------------
# Activity 1 - Vendor spend report
# ---------------------------------------------------------------
print("=== Activity 1: Vendor spend report ===")

# Step 1: empty dictionary -> vendor name : running total
total_by_vendor = {}

# Step 2: loop through the invoices one at a time
for invoice in invoices:
    vendor = invoice["vendor"]
    amount = invoice["amount"]

    # Step 3: "Have I seen this vendor before?"
    if vendor in total_by_vendor:
        # Yes -> add to the total already stored
        total_by_vendor[vendor] = total_by_vendor[vendor] + amount
    else:
        # No -> create the key with this invoice's amount
        total_by_vendor[vendor] = amount

# Step 4: loop through the dictionary and print one line per vendor
for vendor, total in total_by_vendor.items():
    print(f"{vendor}: {total}")

# Stretch: find the vendor with the highest total
top_vendor = None
top_total = 0
for vendor, total in total_by_vendor.items():
    if total > top_total:
        top_vendor = vendor
        top_total = total

print(f"Highest spend: {top_vendor} with {top_total}")


# ---------------------------------------------------------------
# Activity 2 - Approval queue
# ---------------------------------------------------------------
print()
print("=== Activity 2: Approval queue ===")

# Step 1: create the list BEFORE the loop so it doesn't reset each pass
escalated = []

# Step 2: loop through the invoices one at a time
for invoice in invoices:
    amount = invoice["amount"]

    # Step 3: work out the approver (check the biggest threshold first)
    if amount > 500000:
        approver = "Finance Controller"
    elif amount > 100000:
        approver = "Manager"
    else:
        approver = "Standard Process"

    # Store it in the invoice as a new key
    invoice["approver"] = approver

    # Step 4: print id -> approver
    print(f"{invoice['id']} -> {approver}")

    # Step 5: anything other than Standard Process is escalated
    if approver != "Standard Process":
        escalated.append(invoice["id"])

# Step 6: after the loop, print the list and its count
print("Escalated:", escalated)
print("Escalated count:", len(escalated))
