// Day 5 - Assignment 2: interfaces, functions, loops, if and switch with patient data
//
// Run the demo:                 node assignment2_patients.js
// Also add patients yourself:   node assignment2_patients.js --add

import * as readline from "readline";

// ---------------------------------------------------------------
// 1) Interfaces: Patient with a nested MedicalHistory
// ---------------------------------------------------------------

interface MedicalHistory {
    type: string;           // e.g. "Diabetes", "Hypertension", "None"
    fromWhen: Date;         // when the condition started
    familyHistory: boolean; // does it run in the family?
}

interface Patient {
    patientId: number;
    name: string;
    age: number;
    medicalHistory: MedicalHistory; // nested interface
}

// Our array of patients (starts with some sample data)
const patients: Patient[] = [
    {
        patientId: 1,
        name: "Ravi Kumar",
        age: 65,
        medicalHistory: { type: "Diabetes", fromWhen: new Date("2015-03-10"), familyHistory: true },
    },
    {
        patientId: 2,
        name: "Priya Sharma",
        age: 34,
        medicalHistory: { type: "None", fromWhen: new Date("2024-01-01"), familyHistory: false },
    },
];

// ---------------------------------------------------------------
// 2) Function to add a new patient to the array
// ---------------------------------------------------------------

function addPatient(list: Patient[], newPatient: Patient): void {
    list.push(newPatient);
    console.log(`Added patient #${newPatient.patientId} - ${newPatient.name}`);
}

// ---------------------------------------------------------------
// 3) Function to display all patients
//    a) for loop   b) if: age above 60 -> senior citizen
// ---------------------------------------------------------------

function displayPatients(list: Patient[]): void {
    console.log(`\n===== All patients (${list.length}) =====`);

    for (let i = 0; i < list.length; i++) {
        const p = list[i];
        const history = p.medicalHistory;

        console.log(`\nPatient #${p.patientId}`);
        console.log(`  Name           : ${p.name}`);
        console.log(`  Age            : ${p.age}`);
        console.log(`  Condition      : ${history.type}`);
        console.log(`  Since          : ${history.fromWhen.toDateString()}`);
        console.log(`  Family history : ${history.familyHistory ? "Yes" : "No"}`);

        if (p.age > 60) {
            console.log(`  >> ${p.name} is a senior citizen.`);
        }
    }
}

// ---------------------------------------------------------------
// 4) Function using switch to categorize by medical history
// ---------------------------------------------------------------

function categorizePatient(p: Patient): string {
    switch (p.medicalHistory.type.toLowerCase()) {
        case "diabetes":
            return "Diabetes - refer to endocrinology, monitor blood sugar";
        case "hypertension":
            return "Hypertension - refer to cardiology, monitor blood pressure";
        case "none":
            return "None - healthy, routine check-up only";
        default:
            return `Other (${p.medicalHistory.type}) - refer to general physician`;
    }
}

function categorizeAll(list: Patient[]): void {
    console.log("\n===== Patient categories =====");
    for (const p of list) {
        console.log(`  #${p.patientId} ${p.name}: ${categorizePatient(p)}`);
    }
}

// ---------------------------------------------------------------
// 5) Optional: while loop - keep adding patients until the user stops
// ---------------------------------------------------------------

async function addPatientsInteractively(list: Patient[]): Promise<void> {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    const lines = rl[Symbol.asyncIterator](); // gives us one typed line at a time

    // Small helper: print a question and wait for the next line the user types
    async function ask(question: string): Promise<string> {
        process.stdout.write(question);
        const next = await lines.next();
        return next.done ? "n" : String(next.value).trim(); // input ended -> treat as "no"
    }

    let keepGoing = true;

    while (keepGoing) {
        console.log("\n--- Enter new patient details ---");
        const name = await ask("Name: ");

        const age = Number(await ask("Age: "));
        if (!Number.isInteger(age) || age <= 0) {
            console.log("Age must be a whole number above 0. Let's try again.");
            continue; // skip back to the top of the while loop
        }

        const type = (await ask("Condition (Diabetes / Hypertension / None / other): ")) || "None";

        const fromWhen = new Date(await ask("Since when (YYYY-MM-DD): "));
        if (isNaN(fromWhen.getTime())) {
            console.log("That is not a valid date. Let's try again.");
            continue;
        }

        const familyHistory = (await ask("Family history? (y/n): ")).toLowerCase() === "y";

        // next id = highest existing id + 1
        const nextId = list.reduce((max, p) => Math.max(max, p.patientId), 0) + 1;

        addPatient(list, {
            patientId: nextId,
            name,
            age,
            medicalHistory: { type, fromWhen, familyHistory },
        });

        const again = await ask("Add another patient? (y/n): ");
        keepGoing = again.toLowerCase() === "y";
    }

    rl.close();
}

// ---------------------------------------------------------------
// Run everything
// ---------------------------------------------------------------

async function main(): Promise<void> {
    console.log("===== Adding patients =====");
    addPatient(patients, {
        patientId: 3,
        name: "Arjun Mehta",
        age: 72,
        medicalHistory: { type: "Hypertension", fromWhen: new Date("2018-07-22"), familyHistory: true },
    });
    addPatient(patients, {
        patientId: 4,
        name: "Meena Iyer",
        age: 48,
        medicalHistory: { type: "Asthma", fromWhen: new Date("2010-11-05"), familyHistory: false },
    });

    if (process.argv.includes("--add")) {
        await addPatientsInteractively(patients);
    }

    displayPatients(patients);
    categorizeAll(patients);
}

main();
