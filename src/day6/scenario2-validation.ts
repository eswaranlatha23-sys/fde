// Scenario 2: The Bad Data Problem
//
// A partner team sends invoice data as JSON. TypeScript interfaces disappear at runtime,
// so nothing stops a string arriving where a number should be. This file checks every
// record by hand, keeps the valid ones and rejects the rest with specific reasons.
//
// Run:  npm run s2

import { isRecord } from "./fetch-json";

interface InvoiceItem {
  description: string;
  quantity: number;
  unitPrice: number;
}

interface Invoice {
  invoiceNumber: string;
  customer: string;
  issueDate: string; // YYYY-MM-DD
  totalAmount: number;
  items: InvoiceItem[];
}

interface Rejected {
  record: unknown;
  reasons: string[];
}

// The partner's data, exactly as it would arrive over the network: text that must be parsed.
// 6 records: 3 valid, 3 broken in different ways.
const PARTNER_JSON = `[
  {
    "invoiceNumber": "INV-1001",
    "customer": "Acme Supplies",
    "issueDate": "2026-12-01",
    "totalAmount": 1500,
    "items": [
      { "description": "Printer paper", "quantity": 10, "unitPrice": 100 },
      { "description": "Toner", "quantity": 1, "unitPrice": 500 }
    ]
  },
  {
    "invoiceNumber": "INV-1002",
    "issueDate": "2026-12-02",
    "totalAmount": "2400",
    "items": [
      { "description": "Office chair", "quantity": 2, "unitPrice": 1200 }
    ]
  },
  {
    "invoiceNumber": "INV-1003",
    "customer": "Globex Traders",
    "issueDate": "2026-12-03",
    "totalAmount": 899.97,
    "items": [
      { "description": "USB cable", "quantity": 3, "unitPrice": 299.99 }
    ]
  },
  {
    "invoiceNumber": "INV-1004",
    "customer": "Initech Services",
    "issueDate": "2026-12-04",
    "totalAmount": 0,
    "items": null
  },
  {
    "invoiceNumber": "INV-1005",
    "customer": "Hooli Cloud",
    "issueDate": "2026-12-05",
    "totalAmount": 12000,
    "items": [
      { "description": "Cloud hosting, December", "quantity": 1, "unitPrice": 10000 },
      { "description": "Support plan", "quantity": 1, "unitPrice": 2000 }
    ]
  },
  {
    "invoiceNumber": "1006",
    "customer": "Pied Piper Labs",
    "issueDate": "2026-13-40",
    "totalAmount": 750,
    "items": [
      { "description": "Compression licence", "quantity": 1, "unitPrice": 500 },
      { "description": "Setup", "quantity": "2", "unitPrice": 125 },
      { "quantity": 1, "unitPrice": -50 }
    ]
  }
]`;

/** How a value looks, for error messages: string "2400", null, array, number 5... */
function shown(value: unknown): string {
  if (value === null) return "null";
  if (value === undefined) return "nothing";
  if (Array.isArray(value)) return "an array";
  if (typeof value === "string") return `string "${value}"`;
  if (typeof value === "object") return "an object";
  return `${typeof value} ${String(value)}`;
}

/** A real calendar date written as YYYY-MM-DD (2026-02-30 is rejected). */
function isIsoDate(text: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
  const date = new Date(`${text}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(text);
}

/** Everything wrong with one item. `path` is like "items[1]", so messages say exactly where. */
function findItemErrors(item: unknown, path: string): string[] {
  if (!isRecord(item)) return [`${path} must be an object, got ${shown(item)}`];
  const errors: string[] = [];

  if (item.description === undefined) errors.push(`${path}.description is missing`);
  else if (typeof item.description !== "string" || item.description.trim() === "") {
    errors.push(`${path}.description must be a non-empty string, got ${shown(item.description)}`);
  }

  if (item.quantity === undefined) errors.push(`${path}.quantity is missing`);
  else if (typeof item.quantity !== "number") errors.push(`${path}.quantity must be a number, got ${shown(item.quantity)}`);
  else if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
    errors.push(`${path}.quantity must be a whole number above 0, got ${item.quantity}`);
  }

  if (item.unitPrice === undefined) errors.push(`${path}.unitPrice is missing`);
  else if (typeof item.unitPrice !== "number" || !Number.isFinite(item.unitPrice)) {
    errors.push(`${path}.unitPrice must be a number, got ${shown(item.unitPrice)}`);
  } else if (item.unitPrice < 0) errors.push(`${path}.unitPrice must be 0 or more, got ${item.unitPrice}`);

  return errors;
}

function isInvoiceItem(value: unknown): value is InvoiceItem {
  return findItemErrors(value, "item").length === 0;
}

/** Everything wrong with one record. An empty list means it is a valid Invoice. */
function findInvoiceErrors(value: unknown): string[] {
  if (!isRecord(value)) return [`record must be an object, got ${shown(value)}`];
  const errors: string[] = [];

  if (value.invoiceNumber === undefined) errors.push("invoiceNumber is missing");
  else if (typeof value.invoiceNumber !== "string" || !/^INV-\d+$/.test(value.invoiceNumber)) {
    errors.push(`invoiceNumber must be a string like "INV-1001", got ${shown(value.invoiceNumber)}`);
  }

  if (value.customer === undefined) errors.push("customer is missing");
  else if (typeof value.customer !== "string" || value.customer.trim() === "") {
    errors.push(`customer must be a non-empty string, got ${shown(value.customer)}`);
  }

  if (value.issueDate === undefined) errors.push("issueDate is missing");
  else if (typeof value.issueDate !== "string" || !isIsoDate(value.issueDate)) {
    errors.push(`issueDate must be a real date written YYYY-MM-DD, got ${shown(value.issueDate)}`);
  }

  if (value.totalAmount === undefined) errors.push("totalAmount is missing");
  else if (typeof value.totalAmount !== "number" || !Number.isFinite(value.totalAmount)) {
    errors.push(`totalAmount must be a number, got ${shown(value.totalAmount)}`);
  } else if (value.totalAmount < 0) errors.push(`totalAmount must be 0 or more, got ${value.totalAmount}`);

  // Nested items: the list itself, then every item in it.
  const items = value.items;
  if (items === undefined) errors.push("items is missing");
  else if (!Array.isArray(items)) errors.push(`items must be an array, got ${shown(items)}`);
  else if (items.length === 0) errors.push("items must have at least one item");
  else {
    const itemErrors = items.flatMap((item, index) => findItemErrors(item, `items[${index}]`));
    errors.push(...itemErrors);

    // Only when every item is valid can the total be checked against them.
    // items.every(isInvoiceItem) narrows items to InvoiceItem[], again with no casting.
    if (items.every(isInvoiceItem) && typeof value.totalAmount === "number") {
      const cents = items.reduce((sum, item) => sum + Math.round(item.quantity * item.unitPrice * 100), 0);
      if (cents !== Math.round(value.totalAmount * 100)) {
        errors.push(`totalAmount ${value.totalAmount} doesn't match the items, which add up to ${cents / 100}`);
      }
    }
  }
  return errors;
}

/**
 * Type guard. `value is Invoice` tells TypeScript that when this returns true,
 * the value IS an Invoice, so code after the check needs no `as Invoice` cast.
 */
function isInvoice(value: unknown): value is Invoice {
  return findInvoiceErrors(value).length === 0;
}

function separate(records: unknown[]): { valid: Invoice[]; rejected: Rejected[] } {
  const valid: Invoice[] = [];
  const rejected: Rejected[] = [];
  for (const record of records) {
    if (isInvoice(record)) {
      valid.push(record); // record is an Invoice here: narrowed by the type guard, no casting
    } else {
      rejected.push({ record, reasons: findInvoiceErrors(record) });
    }
  }
  return { valid, rejected };
}

function labelOf(record: unknown, index: number): string {
  return isRecord(record) && typeof record.invoiceNumber === "string"
    ? `${record.invoiceNumber} (record ${index + 1})`
    : `record ${index + 1}`;
}

function main(): void {
  const parsed: unknown = JSON.parse(PARTNER_JSON);
  if (!Array.isArray(parsed)) {
    console.error("The partner data must be a list of records.");
    process.exitCode = 1;
    return;
  }

  const { valid, rejected } = separate(parsed);
  console.log(`Checked ${parsed.length} records: ${valid.length} valid, ${rejected.length} rejected.\n`);

  console.log(`VALID (${valid.length})`);
  for (const invoice of valid) {
    // Fully typed: invoice.items[0].unitPrice is a number, and the editor autocompletes it.
    console.log(`  ${invoice.invoiceNumber}  ${invoice.customer}  ${invoice.issueDate}  total ${invoice.totalAmount.toFixed(2)}`);
    for (const item of invoice.items) {
      console.log(`      ${item.quantity} x ${item.description} @ ${item.unitPrice.toFixed(2)}`);
    }
  }

  console.log(`\nREJECTED (${rejected.length})`);
  for (const { record, reasons } of rejected) {
    console.log(`  ${labelOf(record, parsed.indexOf(record))}`);
    for (const reason of reasons) console.log(`      - ${reason}`);
  }
}

main();
