import fs from "fs";
import path from "path";

const inputJson = path.resolve("./kba_data.json"); // Your raw KBA JSON
const outputJson = path.resolve("./carDataGermanyClean.json"); // Output

// --- Utility Functions ---

// Convert kW to PS (rounded)
const kwToPs = (kw) => (kw ? Math.round(kw * 1.35962) : "?");

// Clean brand/model text
function cleanText(txt) {
  return txt?.trim().replace(/\s+/g, " ").replace(/["']/g, "") || "";
}

// Split combined model names (e.g., "FIAT FIORINO,QUBO")
function splitModels(name) {
  if (!name) return [];
  return name
    .split(/[,;]+/)
    .map((n) => cleanText(n))
    .filter(Boolean);
}

// Map KBA fuel codes to readable types
const fuelMap = {
  AA: "Benzin",
  AB: "Diesel",
  AC: "Gas",
  AD: "Hybrid",
  AE: "Benzin/Elektro",
  AF: "Elektro",
};

// --- Main Processing ---

const rawData = JSON.parse(fs.readFileSync(inputJson, "utf-8"));
const brandMap = new Map(); // brand → model → types[]

let brandCounter = 1;
let modelCounter = 1;
let typeCounter = 1;

for (const row of rawData) {
  const brand = cleanText(row.brand);
  if (!brand) continue;

  // Skip absurd kW values (>600kW, clearly data errors unless it's a supercar)
  if (row.powerKw && row.powerKw > 600) continue;

  // Clean and split model(s)
  const models = splitModels(row.model);
  for (const model of models) {
    // Skip placeholder "01-xx-yy" style entries (dates, not real models)
    if (/^\d{2}-\d{2}-\d{2}$/.test(model)) continue;

    const fuel = fuelMap[row.fuelCode] || "Unbekannt";
    const kw = row.powerKw || "?";
    const ps = kwToPs(row.powerKw);
    const cc = row.engineCc || "?";

    const typeEntry = {
      typeId: typeCounter++, // Auto-increment
      hsn: row.hsn,
      tsn: row.tsn,
      powerKw: kw,
      powerPs: ps,
      engineCc: cc,
      fuel,
      seats: row.seats || null,
      maxWeight: row.maxWeight || null,
    };

    if (!brandMap.has(brand)) brandMap.set(brand, new Map());
    const modelMap = brandMap.get(brand);
    if (!modelMap.has(model))
      modelMap.set(model, { modelId: modelCounter++, types: [] });
    modelMap.get(model).types.push(typeEntry);
  }
}

// --- Build Final Structure ---

const finalData = [];
for (const [brand, models] of brandMap.entries()) {
  const modelArray = [];
  const brandId = brandCounter++;

  for (const [model, modelData] of models.entries()) {
    const { modelId, types } = modelData;
    modelArray.push({
      modelId,
      model,
      types: types.sort((a, b) => (a.powerKw || 0) - (b.powerKw || 0)),
    });
  }

  finalData.push({ brandId, brand, models: modelArray });
}

// Sort alphabetically for cleaner dropdowns
finalData.sort((a, b) => a.brand.localeCompare(b.brand));
finalData.forEach((b) =>
  b.models.sort((a, b) => a.model.localeCompare(b.model))
);

// Save output JSON
fs.writeFileSync(outputJson, JSON.stringify(finalData, null, 2), "utf-8");
console.log(`✅ Clean car database with IDs saved to ${outputJson}`);
