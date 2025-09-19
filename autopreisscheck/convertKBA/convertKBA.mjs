import fs from "fs";
import readline from "readline";
import path from "path";

// Path to your CSV input
const inputFilePath = path.join("./kba_data.csv");

// Path to output JSON file
const outputFilePath = path.join("./kba_output.json");

// Define CSV columns based on your structure
const HEADERS = [
  "hsn", // 0
  "tsn", // 1
  "manufacturer", // 2
  "brand", // 3
  "model", // 4
  "tsnAssignmentDate", // 5
  "vehicleClass", // 6
  "fuelCode", // 7
  "fuelCode2", // 8 (not always meaningful, we drop it)
  "powerKw", // 9
  "engineCc", // 10
  "axles", // 11
  "drivenAxles", // 12
  "seats", // 13
  "maxWeight", // 14
];

function parseLine(line) {
  const fields = line.split(",").map((f) => f.trim());
  if (fields.length !== HEADERS.length) return null;

  const [
    hsn,
    tsn,
    manufacturer,
    brand,
    model,
    tsnAssignmentDate,
    vehicleClass,
    fuelCode,
    _fuelCode2,
    powerKw,
    engineCc,
    axles,
    drivenAxles,
    seats,
    maxWeight,
  ] = fields;

  return {
    hsn: hsn.padStart(4, "0"), // ✅ fix: always 4-digit HSN
    tsn,
    manufacturer,
    brand,
    model,
    tsnAssignmentDate,
    vehicleClass,
    fuelCode,
    powerKw: Number(powerKw),
    engineCc: Number(engineCc),
    axles: Number(axles),
    drivenAxles: Number(drivenAxles),
    seats: Number(seats),
    maxWeight: Number(maxWeight),
  };
}

// Read and process the file line by line
async function convertCSVtoJSON() {
  const input = fs.createReadStream(inputFilePath, "utf-8");
  const rl = readline.createInterface({ input });
  const result = [];

  for await (const line of rl) {
    if (!line.trim() || line.startsWith("hsn")) continue;
    const parsed = parseLine(line);
    if (parsed) result.push(parsed);
  }

  fs.writeFileSync(outputFilePath, JSON.stringify(result, null, 2), "utf-8");
  console.log(`✅ Converted ${result.length} entries → ${outputFilePath}`);
}

convertCSVtoJSON().catch((err) => {
  console.error("❌ Error:", err.message);
});
