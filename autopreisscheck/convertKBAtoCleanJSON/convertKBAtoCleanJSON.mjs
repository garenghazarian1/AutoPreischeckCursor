// convertKBAtoStrictJSON.mjs
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { parse } from "csv-parse/sync";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const inputFile = path.resolve(__dirname, "./sv42.csv");
const outputFile = path.resolve(__dirname, "./kba_output.json");

// Pad HSN to 4 digits
const padHsn = (hsn) => hsn.toString().padStart(4, "0");

// Read CSV
const raw = fs.readFileSync(inputFile, "utf-8");
const rows = parse(raw, {
  delimiter: ",",
  skip_empty_lines: true,
});

// Convert each row (direct mapping, no nulls)
const finalData = rows.map((cols) => ({
  hsn: padHsn(cols[0]),
  tsn: cols[1],
  manufacturer: cols[2],
  brand: cols[3],
  model: cols[4],
  tsnAssignmentDate: cols[5],
  vehicleClass: cols[6],
  bodyCode: cols[7],
  fuelCode: cols[8],
  powerKw: cols[9],
  engineCc: cols[10],
  axles: cols[11],
  drivenAxles: cols[12],
  seats: cols[13],
  maxWeight: cols[14],
}));

// Save JSON
fs.writeFileSync(outputFile, JSON.stringify(finalData, null, 2), "utf-8");
console.log(`✅ JSON created: ${outputFile} (${finalData.length} rows)`);
