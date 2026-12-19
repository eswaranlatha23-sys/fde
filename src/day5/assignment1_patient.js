"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// ---------------------------------------------------------------
// Part 1: Variables of different types + typeof
// ---------------------------------------------------------------
// string
var patientName = "Ravi Kumar";
var bloodGroup = "O+";
// number
var patientAge = 45;
var heartRate = 72;
var bodyTemperature = 98.6;
// boolean
var isAdmitted = true;
var hasInsurance = false;
// null (value not known yet)
var dischargeDate = null;
// undefined (declared but never given a value)
var allergies = undefined;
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
// A single patient object
var patient = {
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
var patients = [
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
for (var _i = 0, patients_1 = patients; _i < patients_1.length; _i++) {
    var p = patients_1[_i];
    console.log("#".concat(p.id, " ").concat(p.name, " (").concat(p.age, ") | ").concat(p.email, " | ").concat(p.phone, " | ").concat(p.address.street, ", ").concat(p.address.city, " - ").concat(p.address.zipcode));
}
console.log("\nFull array as a table:");
console.table(patients.map(function (p) { return ({ id: p.id, name: p.name, age: p.age, city: p.address.city, zipcode: p.address.zipcode }); }));
