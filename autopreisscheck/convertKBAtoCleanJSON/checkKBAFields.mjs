// checkKBAFields.mjs
import fs from "fs";
import path from "path";

const inputJson = path.resolve("./carDataGermanyRaw.json"); // or your JSON file
const data = JSON.parse(fs.readFileSync(inputJson, "utf-8"));

// List the expected fields
const expectedFields = [
  "hsn",
  "tsn",
  "manufacturer",
  "brand",
  "model",
  "tsnAssignmentDate",
  "vehicleClass",
  "bodyCode",
  "fuelCode",
  "powerKw",
  "engineCc",
  "axles",
  "drivenAxles",
  "seats",
  "maxWeight",
];

let invalidCount = 0;

data.forEach((row, index) => {
  const keys = Object.keys(row);

  // Check field count
  if (keys.length !== expectedFields.length) {
    console.error(`Row ${index + 1} has ${keys.length} fields (expected 15).`);
    invalidCount++;
  }

  // Check for missing specific fields
  expectedFields.forEach((field) => {
    if (!keys.includes(field)) {
      console.error(`Row ${index + 1} is missing field: ${field}`);
      invalidCount++;
    }
  });
});

if (invalidCount === 0) {
  console.log("✅ All rows have exactly 15 fields, no missing keys.");
} else {
  console.warn(`⚠️ Found ${invalidCount} issues in your JSON.`);
}
