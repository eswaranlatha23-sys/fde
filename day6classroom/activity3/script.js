// Day 6 Activity 3: connect the invoice page to the FastAPI + PostgreSQL API
// (src/day4postgres2/pg). Start the API first: it must be running on this address.
const API_URL = "http://127.0.0.1:8000/invoices";

// Every invoice loaded so far, used to work out the next free invoice ID.
let invoices = [];

const form = document.getElementById("invoice-form");
const idInput = document.getElementById("invoice-id");
const autoIdCheckbox = document.getElementById("auto-id");
const submitButton = document.getElementById("submit-btn");
const formMessage = document.getElementById("form-message");
const listMessage = document.getElementById("list-message");
const rowsBody = document.getElementById("invoice-rows");
const countLabel = document.getElementById("invoice-count");

const money = new Intl.NumberFormat("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// ---------- 1) GET on page load / refresh ----------
document.addEventListener("DOMContentLoaded", () => {
    loadInvoices();
});

async function loadInvoices(newInvoiceId = null) {
    listMessage.textContent = "";
    try {
        const response = await fetch(API_URL);
        if (!response.ok) {
            throw new Error(await errorText(response));
        }
        invoices = await response.json();
        renderTable(invoices, newInvoiceId);
        fillNextId();
    } catch (error) {
        rowsBody.innerHTML = "";
        countLabel.textContent = "";
        showMessage(listMessage, `Could not load invoices: ${networkHint(error)}`, "error");
    }
}

function renderTable(list, newInvoiceId) {
    // 3) Optional: newest invoice first. IDs are INV-<number>, so sort by the number.
    const sorted = [...list].sort((a, b) => idNumber(b.invoice_id) - idNumber(a.invoice_id));

    rowsBody.innerHTML = "";
    if (sorted.length === 0) {
        rowsBody.innerHTML = '<tr class="placeholder"><td colspan="5">No invoices yet. Create one above.</td></tr>';
    }

    for (const invoice of sorted) {
        const row = document.createElement("tr");
        if (invoice.invoice_id === newInvoiceId) {
            row.classList.add("new-row");
        }
        row.append(
            cell(invoice.invoice_id),
            cell(invoice.vendor),
            cell(money.format(invoice.amount), "num"),
            badgeCell(invoice.status, "status"),
            badgeCell(invoice.approval, "approval"),
        );
        rowsBody.append(row);
    }
    countLabel.textContent = `${sorted.length} invoice${sorted.length === 1 ? "" : "s"}`;
}

// textContent (not innerHTML) so data from the database is never run as HTML.
function cell(text, className = "") {
    const td = document.createElement("td");
    td.textContent = text;
    if (className) td.className = className;
    return td;
}

function badgeCell(value, kind) {
    const td = document.createElement("td");
    const badge = document.createElement("span");
    badge.className = `${kind} ${String(value).toLowerCase()}`;
    badge.textContent = String(value).replaceAll("_", " ");
    td.append(badge);
    return td;
}

// ---------- 2) POST when the invoice is submitted ----------
submitButton.addEventListener("click", async (event) => {
    event.preventDefault(); // stop the browser's normal form submit and page reload

    // Send the data as a map (object). Convert each value to the type the API expects.
    const data = {
        invoice_id: idInput.value.trim().toUpperCase(),            // string "INV-<number>"
        vendor: document.getElementById("vendor").value.trim(),    // string
        amount: Number(document.getElementById("amount").value),  // number, not the text "1500"
        status: document.getElementById("status").value,          // string, e.g. "PENDING"
    };

    const problem = checkData(data);
    if (problem) {
        showMessage(formMessage, problem, "error");
        return;
    }

    submitButton.disabled = true;
    showMessage(formMessage, "Saving…", "info");
    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
        });
        if (!response.ok) {
            throw new Error(await errorText(response));
        }
        const saved = await response.json();
        showMessage(formMessage, `Invoice ${saved.invoice_id} saved (approval: ${saved.approval.replaceAll("_", " ")}).`, "success");
        resetFormFields();

        // 3) Optional: in the same click, GET the list again and highlight the new invoice.
        await loadInvoices(saved.invoice_id);
    } catch (error) {
        showMessage(formMessage, `Not saved: ${networkHint(error)}`, "error");
    } finally {
        submitButton.disabled = false;
    }
});

function checkData(data) {
    if (!/^INV-\d+$/.test(data.invoice_id)) return "Invoice ID must look like INV-104.";
    if (!data.vendor) return "Enter a vendor name.";
    if (!Number.isFinite(data.amount) || data.amount <= 0) return "Enter an amount greater than 0.";
    if (Math.round(data.amount * 100) !== data.amount * 100) return "Amount can have at most 2 decimal places.";
    return null;
}

// ---------- Next free invoice ID (checkbox) ----------
autoIdCheckbox.addEventListener("change", fillNextId);

function fillNextId() {
    idInput.readOnly = autoIdCheckbox.checked;
    if (autoIdCheckbox.checked) {
        const highest = Math.max(100, ...invoices.map((invoice) => idNumber(invoice.invoice_id)));
        idInput.value = `INV-${highest + 1}`;
    }
}

// After a save: empty the fields but keep the theme and the success message.
function resetFormFields() {
    document.getElementById("vendor").value = "";
    document.getElementById("amount").value = "";
    document.getElementById("status").value = "PENDING";
    fillNextId();
}

// The Clear button: the browser resets every field, including the theme radios.
// Put the chosen theme back, refill the automatic ID and clear the message.
form.addEventListener("reset", () => {
    const darkTheme = document.getElementById("theme-dark").checked;
    setTimeout(() => {
        document.getElementById(darkTheme ? "theme-dark" : "theme-light").checked = true;
        fillNextId();
        formMessage.textContent = "";
        formMessage.className = "message";
    });
});

// ---------- Helpers ----------
function idNumber(invoiceId) {
    const match = /^INV-(\d+)$/.exec(invoiceId || "");
    return match ? Number(match[1]) : 0;
}

// FastAPI errors carry a "detail": a string (404, 409) or a list of field problems (422).
async function errorText(response) {
    try {
        const body = await response.json();
        if (typeof body.detail === "string") return body.detail;
        if (Array.isArray(body.detail)) {
            return body.detail.map((d) => `${d.loc?.at(-1) ?? "field"}: ${d.msg}`).join("; ");
        }
    } catch {
        // not JSON: fall through
    }
    return `HTTP ${response.status}`;
}

// fetch throws a TypeError when the API is down or CORS blocks the response.
function networkHint(error) {
    if (error instanceof TypeError) {
        return `the API at ${API_URL} did not answer. Is uvicorn running, with CORS enabled?`;
    }
    return error.message;
}

function showMessage(element, text, kind) {
    element.textContent = text;
    element.className = `message ${kind}`;
}
