"use strict";
// Day 5 - Assignment 2: interfaces, functions, loops, if and switch with patient data
//
// Run the demo:                 node assignment2_patients.js
// Also add patients yourself:   node assignment2_patients.js --add
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
var readline = require("readline");
// Our array of patients (starts with some sample data)
var patients = [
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
function addPatient(list, newPatient) {
    list.push(newPatient);
    console.log("Added patient #".concat(newPatient.patientId, " - ").concat(newPatient.name));
}
// ---------------------------------------------------------------
// 3) Function to display all patients
//    a) for loop   b) if: age above 60 -> senior citizen
// ---------------------------------------------------------------
function displayPatients(list) {
    console.log("\n===== All patients (".concat(list.length, ") ====="));
    for (var i = 0; i < list.length; i++) {
        var p = list[i];
        var history_1 = p.medicalHistory;
        console.log("\nPatient #".concat(p.patientId));
        console.log("  Name           : ".concat(p.name));
        console.log("  Age            : ".concat(p.age));
        console.log("  Condition      : ".concat(history_1.type));
        console.log("  Since          : ".concat(history_1.fromWhen.toDateString()));
        console.log("  Family history : ".concat(history_1.familyHistory ? "Yes" : "No"));
        if (p.age > 60) {
            console.log("  >> ".concat(p.name, " is a senior citizen."));
        }
    }
}
// ---------------------------------------------------------------
// 4) Function using switch to categorize by medical history
// ---------------------------------------------------------------
function categorizePatient(p) {
    switch (p.medicalHistory.type.toLowerCase()) {
        case "diabetes":
            return "Diabetes - refer to endocrinology, monitor blood sugar";
        case "hypertension":
            return "Hypertension - refer to cardiology, monitor blood pressure";
        case "none":
            return "None - healthy, routine check-up only";
        default:
            return "Other (".concat(p.medicalHistory.type, ") - refer to general physician");
    }
}
function categorizeAll(list) {
    console.log("\n===== Patient categories =====");
    for (var _i = 0, list_1 = list; _i < list_1.length; _i++) {
        var p = list_1[_i];
        console.log("  #".concat(p.patientId, " ").concat(p.name, ": ").concat(categorizePatient(p)));
    }
}
// ---------------------------------------------------------------
// 5) Optional: while loop - keep adding patients until the user stops
// ---------------------------------------------------------------
function addPatientsInteractively(list) {
    return __awaiter(this, void 0, void 0, function () {
        // Small helper: print a question and wait for the next line the user types
        function ask(question) {
            return __awaiter(this, void 0, void 0, function () {
                var next;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            process.stdout.write(question);
                            return [4 /*yield*/, lines.next()];
                        case 1:
                            next = _a.sent();
                            return [2 /*return*/, next.done ? "n" : String(next.value).trim()]; // input ended -> treat as "no"
                    }
                });
            });
        }
        var rl, lines, keepGoing, name_1, age, _a, type, fromWhen, _b, familyHistory, nextId, again;
        return __generator(this, function (_c) {
            switch (_c.label) {
                case 0:
                    rl = readline.createInterface({ input: process.stdin, output: process.stdout });
                    lines = rl[Symbol.asyncIterator]();
                    keepGoing = true;
                    _c.label = 1;
                case 1:
                    if (!keepGoing) return [3 /*break*/, 8];
                    console.log("\n--- Enter new patient details ---");
                    return [4 /*yield*/, ask("Name: ")];
                case 2:
                    name_1 = _c.sent();
                    _a = Number;
                    return [4 /*yield*/, ask("Age: ")];
                case 3:
                    age = _a.apply(void 0, [_c.sent()]);
                    if (!Number.isInteger(age) || age <= 0) {
                        console.log("Age must be a whole number above 0. Let's try again.");
                        return [3 /*break*/, 1]; // skip back to the top of the while loop
                    }
                    return [4 /*yield*/, ask("Condition (Diabetes / Hypertension / None / other): ")];
                case 4:
                    type = (_c.sent()) || "None";
                    _b = Date.bind;
                    return [4 /*yield*/, ask("Since when (YYYY-MM-DD): ")];
                case 5:
                    fromWhen = new (_b.apply(Date, [void 0, _c.sent()]))();
                    if (isNaN(fromWhen.getTime())) {
                        console.log("That is not a valid date. Let's try again.");
                        return [3 /*break*/, 1];
                    }
                    return [4 /*yield*/, ask("Family history? (y/n): ")];
                case 6:
                    familyHistory = (_c.sent()).toLowerCase() === "y";
                    nextId = list.reduce(function (max, p) { return Math.max(max, p.patientId); }, 0) + 1;
                    addPatient(list, {
                        patientId: nextId,
                        name: name_1,
                        age: age,
                        medicalHistory: { type: type, fromWhen: fromWhen, familyHistory: familyHistory },
                    });
                    return [4 /*yield*/, ask("Add another patient? (y/n): ")];
                case 7:
                    again = _c.sent();
                    keepGoing = again.toLowerCase() === "y";
                    return [3 /*break*/, 1];
                case 8:
                    rl.close();
                    return [2 /*return*/];
            }
        });
    });
}
// ---------------------------------------------------------------
// Run everything
// ---------------------------------------------------------------
function main() {
    return __awaiter(this, void 0, void 0, function () {
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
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
                    if (!process.argv.includes("--add")) return [3 /*break*/, 2];
                    return [4 /*yield*/, addPatientsInteractively(patients)];
                case 1:
                    _a.sent();
                    _a.label = 2;
                case 2:
                    displayPatients(patients);
                    categorizeAll(patients);
                    return [2 /*return*/];
            }
        });
    });
}
main();
