// Day 5 - Assignment 3: call last week's FastAPI server with fetch
// and validate the response format using interfaces.
//
// Server: Week 2 homework "Expense Claims API" (day4_homework/expense_api)
//   cd day4_homework/expense_api
//   ..\..\.venv\Scripts\python.exe -m uvicorn main:app --port 8000
//
// Run this file:   npm run a3

import nodeFetch from "node-fetch";

// Node 18+ has fetch built in. Node 16 does not, so fall back to the node-fetch package.
const fetchFn: typeof fetch = (globalThis.fetch ?? nodeFetch) as unknown as typeof fetch;

const BASE_URL = "http://127.0.0.1:8000";

// ---------------------------------------------------------------
// Interfaces: the response format we expect from the API
// ---------------------------------------------------------------

type Category = "TRAVEL" | "MEALS" | "EQUIPMENT" | "TRAINING";
type Approval = "AUTO_APPROVE" | "MANAGER_REVIEW" | "FINANCE_REVIEW" | "INVALID";

// GET /expenses  and  GET /expenses/{id}
interface Expense {
    id: number;
    employee: string | null; // null when the claim has no employee (approval = INVALID)
    category: Category;
    amount: number;
    status: string;
    approval: Approval;
}

// GET /summary
interface Summary {
    total_claims: number;
    total_amount: number;
    by_approval: Record<Approval, number>;
    by_category: Record<string, number>;
}

// ---------------------------------------------------------------
// Validators
// An interface only exists while compiling - it disappears in the
// JavaScript that runs. So we check the real data at runtime and
// only then tell TypeScript "this really is an Expense".
// ---------------------------------------------------------------

const CATEGORIES: Category[] = ["TRAVEL", "MEALS", "EQUIPMENT", "TRAINING"];
const APPROVALS: Approval[] = ["AUTO_APPROVE", "MANAGER_REVIEW", "FINANCE_REVIEW", "INVALID"];

// Returns a list of problems; an empty list means the object matches the Expense interface.
function findExpenseErrors(data: unknown): string[] {
    if (typeof data !== "object" || data === null) {
        return ["not an object"];
    }
    const obj = data as Record<string, unknown>;
    const errors: string[] = [];

    if (typeof obj.id !== "number" || !Number.isInteger(obj.id)) errors.push("id must be a whole number");
    if (obj.employee !== null && typeof obj.employee !== "string") errors.push("employee must be a string or null");
    if (!CATEGORIES.includes(obj.category as Category)) errors.push(`category must be one of ${CATEGORIES.join("/")}`);
    if (typeof obj.amount !== "number") errors.push("amount must be a number");
    if (typeof obj.status !== "string") errors.push("status must be a string");
    if (!APPROVALS.includes(obj.approval as Approval)) errors.push(`approval must be one of ${APPROVALS.join("/")}`);

    return errors;
}

// Type guard: if this returns true, TypeScript treats `data` as an Expense afterwards.
function isExpense(data: unknown): data is Expense {
    return findExpenseErrors(data).length === 0;
}

function isSummary(data: unknown): data is Summary {
    if (typeof data !== "object" || data === null) return false;
    const obj = data as Record<string, unknown>;
    return (
        typeof obj.total_claims === "number" &&
        typeof obj.total_amount === "number" &&
        typeof obj.by_approval === "object" && obj.by_approval !== null &&
        APPROVALS.every((a) => typeof (obj.by_approval as Record<string, unknown>)[a] === "number") &&
        typeof obj.by_category === "object" && obj.by_category !== null
    );
}

// ---------------------------------------------------------------
// GET helpers using fetch
// ---------------------------------------------------------------

// Fetch a URL and return the parsed JSON. Throws on a non-2xx status.
async function getJson(path: string): Promise<unknown> {
    const response = await fetchFn(`${BASE_URL}${path}`);
    if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(`GET ${path} -> ${response.status} ${body.detail ?? response.statusText}`);
    }
    return response.json();
}

// GET /expenses (optionally filtered by approval) -> multiple records
async function getAllExpenses(approval?: Approval): Promise<Expense[]> {
    const path = approval ? `/expenses?approval=${approval}` : "/expenses";
    const data = await getJson(path);

    if (!Array.isArray(data)) {
        throw new Error(`GET ${path}: expected an array, got ${typeof data}`);
    }
    data.forEach((item, index) => {
        const errors = findExpenseErrors(item);
        if (errors.length > 0) {
            throw new Error(`GET ${path}: item ${index} is invalid -> ${errors.join(", ")}`);
        }
    });
    return data as Expense[];
}

// GET /expenses/{id} -> single record
async function getExpenseById(id: number): Promise<Expense> {
    const data = await getJson(`/expenses/${id}`);
    if (!isExpense(data)) {
        throw new Error(`GET /expenses/${id}: invalid format -> ${findExpenseErrors(data).join(", ")}`);
    }
    return data; // TypeScript now knows this is an Expense
}

// GET /summary
async function getSummary(): Promise<Summary> {
    const data = await getJson("/summary");
    if (!isSummary(data)) {
        throw new Error("GET /summary: invalid format");
    }
    return data;
}

// ---------------------------------------------------------------
// Display helper
// ---------------------------------------------------------------

function showExpense(e: Expense): void {
    const employee = e.employee ?? "(missing)";
    console.log(`  #${String(e.id).padEnd(3)} ${employee.padEnd(16)} ${e.category.padEnd(10)} ${e.amount.toFixed(2).padStart(10)}  ${e.approval}`);
}

// ---------------------------------------------------------------
// Run all the calls
// ---------------------------------------------------------------

async function main(): Promise<void> {
    // 1) Multiple records
    console.log("===== 1) GET /expenses (multiple) =====");
    const all = await getAllExpenses();
    console.log(`Valid format: ${all.length} expenses received`);
    all.forEach(showExpense);

    // 2) Single record
    console.log("\n===== 2) GET /expenses/8 (single) =====");
    const one = await getExpenseById(8);
    console.log("Valid format:", one);

    // 3) Single record with employee = null (still valid by our interface)
    console.log("\n===== 3) GET /expenses/7 (employee is null) =====");
    showExpense(await getExpenseById(7));

    // 4) Filtered list
    console.log("\n===== 4) GET /expenses?approval=FINANCE_REVIEW =====");
    const finance = await getAllExpenses("FINANCE_REVIEW");
    finance.forEach(showExpense);

    // 5) Summary
    console.log("\n===== 5) GET /summary =====");
    const summary = await getSummary();
    console.log(`Total claims: ${summary.total_claims}, total amount: ${summary.total_amount}`);
    console.log("By approval:", summary.by_approval);
    console.log("By category:", summary.by_category);

    // 6) Error handling: an id that does not exist
    console.log("\n===== 6) GET /expenses/999 (not found) =====");
    try {
        await getExpenseById(999);
    } catch (err) {
        console.log("Handled error:", (err as Error).message);
    }

    // 7) Prove the validator catches a bad response format
    console.log("\n===== 7) Validator on a badly formatted object =====");
    const badResponse = { id: "8", employee: 42, category: "FOOD", amount: "4200", approval: "MAYBE" };
    console.log("isExpense:", isExpense(badResponse));
    console.log("Problems :", findExpenseErrors(badResponse));
}

main().catch((err) => {
    console.error("\nFailed:", (err as Error).message);
    console.error("Is the uvicorn server running on", BASE_URL, "?");
    process.exitCode = 1;
});
