const fs = require("fs");
const path = require("path");

// === CONFIG ===
const inputPath = path.join(__dirname, "kbaRaw.json");
const outputPath = path.join(__dirname, "kbaStructured.json");

// === Load Raw Data ===
let rawData;
try {
  const fileContents = fs.readFileSync(inputPath, "utf8");
  rawData = JSON.parse(fileContents);
  console.log("📄 Total raw entries loaded:", rawData.length);
} catch (err) {
  console.error("❌ Failed to load or parse input file:", err.message);
  process.exit(1);
}

// === Transformation Logic ===
function transformKBAData(input) {
  const result = {};

  for (const entry of input) {
    if (!entry || typeof entry !== "object") continue;

    const { brand, model, hsn, tsn } = entry;
    if (!brand || !model || !hsn || !tsn) continue;

    if (!result[brand]) {
      result[brand] = [];
    }

    const exists = result[brand].some(
      (item) => item.model === model && item.tsn === tsn
    );

    if (!exists) {
      result[brand].push({ model, hsn, tsn });
    }
  }

  return result;
}

// === Execute Transformation ===
const structured = transformKBAData(rawData);

// === Save to File ===
try {
  fs.writeFileSync(outputPath, JSON.stringify(structured, null, 2), "utf8");
  console.log(`✅ Transformed data saved to: ${outputPath}`);
  console.log("✅ Total brands:", Object.keys(structured).length);
} catch (err) {
  console.error("❌ Failed to write output file:", err.message);
  process.exit(1);
}
