// Day 5 - Assignment 1: TypeScript basics with healthcare patient data
export {}; // keeps this file's variables private (no clash with other .ts files)

// ---------------------------------------------------------------
// Part 1: Variables of different types + typeof
// ---------------------------------------------------------------

// string
let patientName: string = "Ravi Kumar";
let bloodGroup: string = "O+";

// number
let patientAge: number = 45;
let heartRate: number = 72;
let bodyTemperature: number = 98.6;

// boolean
let isAdmitted: boolean = true;
let hasInsurance: boolean = false;

// null (value not known yet)
let dischargeDate: null = null;

// undefined (declared but never given a value)
let allergies: undefined = undefined;

console.log("----- Part 1: typeof -----");
console.log("patientName     :", patientName, "->", typeof patientName);
console.log("bloodGroup      :", bloodGroup, "->", typeof bloodGroup);
console.log("patientAge      :", patientAge, "->", typeof patientAge);
console.log("heartRate       :", heartRate, "->", typeof heartRate);
console.log("bodyTemperature :", bodyTemperature, "->", typeof bodyTemperature);
console.log("isAdmitted      :", isAdmitted, "->", typeof isAdmitted);
console.log("hasInsurance    :", hasInsurance, "->", typeof hasInsurance);
console.log("dischargeDate   :", dischargeDate, "->", typeof dischargeDate); // "object" (a famous JS quirk)
console.log("allergies       :", allergies, "->", typeof allergies);

// ---------------------------------------------------------------
// Part 2: Object and array of objects for patient information
// ---------------------------------------------------------------

// The "shape" of an address and a patient (like a Pydantic model in Python)
interface Address {
    street: string;
    city: string;
    zipcode: string; // string, so leading zeros are kept
}

interface Patient {
    id: number;
    age: number;
    name: string;
    email: string;
    address: Address; // nested object
    phone: string;    // string, so "+91" and leading zeros are kept
}

// A single patient object
const patient: Patient = {
    id: 1,
    age: 45,
    name: "Ravi Kumar",
    email: "ravi.kumar@example.com",
    address: {
        street: "12 Gandhi Street",
        city: "Chennai",
        zipcode: "600001",
    },
    phone: "+91-9876543210",
};

console.log("\n----- Part 2a: single patient object -----");
console.log(patient);
console.log("Name :", patient.name);
console.log("City :", patient.address.city); // reading a nested value

// An array of patient objects
const patients: Patient[] = [
    patient,
    {
        id: 2,
        age: 32,
        name: "Priya Sharma",
        email: "priya.sharma@example.com",
        address: { street: "45 MG Road", city: "Bengaluru", zipcode: "560001" },
        phone: "+91-9123456780",
    },
    {
        id: 3,
        age: 67,
        name: "Arjun Mehta",
        email: "arjun.mehta@example.com",
        address: { street: "8 Marine Drive", city: "Mumbai", zipcode: "400002" },
        phone: "+91-9988776655",
    },
];

console.log("\n----- Part 2b: array of patient objects -----");
console.log("Total patients:", patients.length);

for (const p of patients) {
    console.log(`#${p.id} ${p.name} (${p.age}) | ${p.email} | ${p.phone} | ${p.address.street}, ${p.address.city} - ${p.address.zipcode}`);
}

console.log("\nFull array as a table:");
console.table(
    patients.map((p) => ({ id: p.id, name: p.name, age: p.age, city: p.address.city, zipcode: p.address.zipcode }))
);
