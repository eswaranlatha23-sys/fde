# Day 1 Classroom Activities - function version
# Same logic as day1_activities.py, split into small reusable functions.


def get_invoices():
    """Return the invoice data: a list of dictionaries."""
    return [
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
def calculate_total_by_vendor(invoices):
    """Build and return a dictionary of vendor -> total amount."""
    total_by_vendor = {}
    for invoice in invoices:
        vendor = invoice["vendor"]
        amount = invoice["amount"]
        if vendor in total_by_vendor:          # seen this vendor before?
            total_by_vendor[vendor] += amount  # yes -> add to the total
        else:
            total_by_vendor[vendor] = amount   # no -> create the key
    return total_by_vendor


def print_vendor_report(total_by_vendor):
    """Print one line per vendor with its total."""
    for vendor, total in total_by_vendor.items():
        print(f"{vendor}: {total}")


def find_top_vendor(total_by_vendor):
    """Return (vendor, total) for the vendor with the highest total."""
    top_vendor = None
    top_total = 0
    for vendor, total in total_by_vendor.items():
        if total > top_total:
            top_vendor = vendor
            top_total = total
    return top_vendor, top_total


# ---------------------------------------------------------------
# Activity 2 - Approval queue
# ---------------------------------------------------------------
def get_approver(amount):
    """Return the approver for a given amount (biggest threshold first)."""
    if amount > 500000:
        return "Finance Controller"
    elif amount > 100000:
        return "Manager"
    else:
        return "Standard Process"


def process_approvals(invoices):
    """Add an 'approver' key to each invoice, print it, and
    return the list of escalated invoice ids."""
    escalated = []  # created once, before the loop
    for invoice in invoices:
        approver = get_approver(invoice["amount"])
        invoice["approver"] = approver
        print(f"{invoice['id']} -> {approver}")
        if approver != "Standard Process":
            escalated.append(invoice["id"])
    return escalated


def print_escalated(escalated):
    """Print the escalated list and how many items it holds."""
    print("Escalated:", escalated)
    print("Escalated count:", len(escalated))


# ---------------------------------------------------------------
# Main program: calls the functions in order
# ---------------------------------------------------------------
def main():
    invoices = get_invoices()

    print("=== Activity 1: Vendor spend report ===")
    totals = calculate_total_by_vendor(invoices)
    print_vendor_report(totals)
    top_vendor, top_total = find_top_vendor(totals)
    print(f"Highest spend: {top_vendor} with {top_total}")

    print()
    print("=== Activity 2: Approval queue ===")
    escalated = process_approvals(invoices)
    print_escalated(escalated)


if __name__ == "__main__":
    main()
