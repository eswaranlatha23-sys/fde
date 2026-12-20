// Scenario 1: The Invoice Dashboard
//
// Reads every invoice from last week's invoice API (src/day4, uvicorn on localhost:8000)
// and prints a report. Then lets someone look up one invoice by its number.
//
// Run the API first:   cd src/day4  ->  uvicorn main:app --reload
// Then:                npm run s1            (asks for invoice numbers)
//                      npm run s1 -- 8 42    (looks up 8 and 42, no questions)

import * as readline from "readline";
import { fetchJson, HttpError, isRecord, NetworkError, TimeoutError } from "./fetch-json";

const BASE_URL = process.env.INVOICE_API_URL ?? "http://127.0.0.1:8000";

/** One invoice, as the Day 4 API returns it (see src/day4/models.py). */
interface Invoice {
  id: number;
  vendor: string | null; // the customer billed; the API allows it to be empty
  amount: number;
  status: string;
}

interface Report {
  count: number;
  revenue: number;
  highest: Invoice[]; // more than one if several share the top amount
  customers: string[];
  byCustomer: Map<string, Invoice[]>;
}

const NO_NAME = "(no customer name)";
const customerOf = (invoice: Invoice): string => invoice.vendor ?? NO_NAME;
const money = (n: number): string => n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Type guard: after `if (isInvoice(x))`, TypeScript treats x as an Invoice. */
function isInvoice(value: unknown): value is Invoice {
  return isRecord(value) &&
    typeof value.id === "number" && Number.isInteger(value.id) &&
    (typeof value.vendor === "string" || value.vendor === null) &&
    typeof value.amount === "number" && Number.isFinite(value.amount) &&
    typeof value.status === "string";
}

/** Add money in whole cents, so 0.1 + 0.2 doesn't turn into 0.30000000000000004. */
function sum(amounts: number[]): number {
  return amounts.reduce((total, amount) => total + Math.round(amount * 100), 0) / 100;
}

function buildReport(invoices: Invoice[]): Report {
  const top = Math.max(...invoices.map((invoice) => invoice.amount));

  const byCustomer = new Map<string, Invoice[]>();
  for (const invoice of invoices) {
    const name = customerOf(invoice);
    const group = byCustomer.get(name) ?? [];
    group.push(invoice);
    byCustomer.set(name, group);
  }

  return {
    count: invoices.length,
    revenue: sum(invoices.map((invoice) => invoice.amount)),
    highest: invoices.filter((invoice) => invoice.amount === top),
    customers: [...new Set(invoices.map(customerOf))].sort((a, b) => a.localeCompare(b)), // a Set drops duplicates
    byCustomer: new Map([...byCustomer].sort(([a], [b]) => a.localeCompare(b))),
  };
}

function describe(invoice: Invoice): string {
  return `#${invoice.id}  ${customerOf(invoice)}  ${money(invoice.amount)}  (${invoice.status})`;
}

function printReport(report: Report): void {
  const line = "=".repeat(60);
  console.log(line);
  console.log(`INVOICE DASHBOARD   source: ${BASE_URL}/invoices`);
  console.log(line);
  console.log(`Total invoices:   ${report.count}`);
  console.log(`Total revenue:    ${money(report.revenue)}`);
  for (const invoice of report.highest) console.log(`Highest invoice:  ${describe(invoice)}`);

  console.log(`\nCustomers (${report.customers.length}, no duplicates):`);
  for (const name of report.customers) console.log(`  - ${name}`);

  console.log("\nInvoices by customer:");
  for (const [name, invoices] of report.byCustomer) {
    const label = `${invoices.length} invoice${invoices.length === 1 ? "" : "s"}`;
    console.log(`  ${name.padEnd(22)} ${label.padEnd(11)} total ${money(sum(invoices.map((i) => i.amount))).padStart(12)}`);
    for (const invoice of invoices) {
      console.log(`      #${String(invoice.id).padEnd(4)} ${money(invoice.amount).padStart(12)}  ${invoice.status}`);
    }
  }
  console.log(line);
}

/** Look up one invoice and return a line to print. Never throws: every problem gets a friendly message. */
async function lookUp(typed: string, knownIds: number[]): Promise<string> {
  const value = typed.trim().replace(/^#/, "");
  if (!/^\d+$/.test(value)) {
    return `"${typed.trim()}" isn't an invoice number. Invoice numbers are whole numbers, like ${knownIds[0] ?? 1}.`;
  }
  try {
    const data = await fetchJson(`${BASE_URL}/invoices/${value}`);
    if (!isInvoice(data)) return `Invoice ${value} came back in an unexpected format.`;
    return `Found: ${describe(data)}`;
  } catch (error) {
    if (error instanceof HttpError && error.status === 404) {
      return `Sorry, there's no invoice number ${value}. Invoices on file: ${knownIds.join(", ")}.`;
    }
    if (error instanceof TimeoutError || error instanceof NetworkError) {
      return `Couldn't look up invoice ${value}: the invoice API isn't answering. Is uvicorn still running?`;
    }
    return `Couldn't look up invoice ${value}: ${error instanceof Error ? error.message : String(error)}`;
  }
}

/** Ask for invoice numbers until a blank line (or the end of piped input). */
async function askForLookups(knownIds: number[]): Promise<void> {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const lines = rl[Symbol.asyncIterator](); // unlike rl.question, this also works with piped input
  try {
    for (;;) {
      process.stdout.write("\nInvoice number to look up (press Enter to finish): ");
      const next = await lines.next();
      if (next.done || next.value.trim() === "") break;
      console.log(await lookUp(next.value, knownIds));
    }
  } finally {
    rl.close();
  }
  console.log("Done.");
}

async function main(): Promise<void> {
  let data: unknown;
  try {
    data = await fetchJson(`${BASE_URL}/invoices`);
  } catch (error) {
    console.error(`Can't load invoices from ${BASE_URL}.`);
    console.error(error instanceof Error ? error.message : String(error));
    console.error("Start the invoice API first:  cd src/day4  then  uvicorn main:app --reload");
    process.exitCode = 1;
    return;
  }

  if (!Array.isArray(data)) {
    console.error("The API answered, but not with a list of invoices.");
    process.exitCode = 1;
    return;
  }
  const invoices = data.filter(isInvoice); // filter with a type guard gives Invoice[]
  const skipped = data.length - invoices.length;
  if (skipped > 0) console.warn(`Skipped ${skipped} record(s) that don't look like invoices.`);
  if (invoices.length === 0) {
    console.log("There are no invoices yet.");
    return;
  }

  printReport(buildReport(invoices));

  const knownIds = invoices.map((invoice) => invoice.id).sort((a, b) => a - b);
  const fromCommandLine = process.argv.slice(2);
  if (fromCommandLine.length > 0) {
    for (const typed of fromCommandLine) console.log(await lookUp(typed, knownIds));
  } else {
    await askForLookups(knownIds);
  }
}

main();
