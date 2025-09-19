// convertCSVtoJSON.mjs
import fs from "fs";
import path from "path";
import { parse } from "csv-parse/sync";

const inputCsv = path.resolve("./sv42.csv"); // Input CSV
const outputJson = path.resolve("./carDataPS.json"); // Output JSON

// --- Column headers (exact KBA order) ---
const headers = [
  "hsn", // 1 Herstellerschlüsselnummer
  "tsn", // 2 Typschlüsselnummer
  "manufacturer", // 3 Hersteller-Klartext
  "brand", // 4 Fabrikmarke
  "model", // 5 Handelsname
  "tsnAssignmentDate", // 6 Zuteilungsdatum
  "vehicleClass", // 7 Fahrzeugklasse
  "bodyCode", // 8 Code zum Aufbau (Karosserieform)
  "fuelCode", // 9 Code zur Kraftstoffart/Energiequelle
  "powerKw", // 10 Nennleistung in kW
  "engineCc", // 11 Hubraum (ccm)
  "axles", // 12 Anzahl Achsen
  "drivenAxles", // 13 Anzahl Antriebsachsen
  "seats", // 14 Anzahl Sitzplätze (inkl. Fahrer)
  "maxWeight", // 15 Zulässiges Gesamtgewicht (kg)
];

// --- Fuel code mapping (includes numeric codes) ---
const fuelMap = {
  1: "Benzin",
  2: "Diesel",
  3: "Gas",
  4: "Hybrid",
  5: "Elektro",
  AA: "Benzin",
  AB: "Diesel",
  AC: "Gas",
  AD: "Hybrid",
  AE: "Benzin/Elektro",
  AF: "Diesel/Elektro",
  AG: "Elektro",
  AH: "Wasserstoff",
  SB: "Sonstiger Brennstoff",
  "": "Unbekannt",
};

// --- Body code mapping (common KBA categories) ---
const bodyMap = {
  AA: "Limousine",
  AB: "Kombi",
  AC: "SUV",
  AD: "Coupé",
  AE: "Cabrio/Roadster",
  AF: "Pickup",
  AG: "Van/Kleinbus",
  M1: "Pkw (allgemein)",
  "": "Unbekannt",
};

// --- Helpers ---
function padHsn(hsn) {
  return hsn ? hsn.toString().padStart(4, "0") : "";
}

function kwToPs(kw) {
  const n = Number(kw);
  return isNaN(n) ? null : Math.round(n * 1.35962);
}

function toNumber(value) {
  const n = Number(value);
  return isNaN(n) ? null : n;
}

// --- Main conversion ---
function convertCSV() {
  const csvData = fs.readFileSync(inputCsv, "utf-8");

  const records = parse(csvData, {
    delimiter: ",",
    skip_empty_lines: true,
  });

  const jsonData = records.map((row, index) => {
    const obj = {};

    headers.forEach((key, i) => {
      obj[key] = row[i] ?? null;
    });

    // Normalize fields
    obj.hsn = padHsn(obj.hsn);
    obj.powerKw = toNumber(obj.powerKw);
    obj.engineCc = toNumber(obj.engineCc);
    obj.axles = toNumber(obj.axles);
    obj.drivenAxles = toNumber(obj.drivenAxles);
    obj.seats = toNumber(obj.seats);
    obj.maxWeight = toNumber(obj.maxWeight);

    // Human-readable mappings
    obj.fuelCode = fuelMap[obj.fuelCode] || obj.fuelCode || "Unbekannt";
    obj.bodyCode = bodyMap[obj.bodyCode] || obj.bodyCode || "Unbekannt";

    // Add PS (calculated)
    obj.powerPs = kwToPs(obj.powerKw);

    // Unique ID
    obj.id = index + 1;

    return obj;
  });

  fs.writeFileSync(outputJson, JSON.stringify(jsonData, null, 2), "utf-8");
  console.log(`✅ Converted ${records.length} rows → ${outputJson}`);
}

convertCSV();
