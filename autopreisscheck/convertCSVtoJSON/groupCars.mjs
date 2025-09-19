// convertToGrouped.mjs
import fs from "fs";
import path from "path";

const inputFile = path.resolve("./carDataPS.json"); // your flat JSON
const outputFile = path.resolve("./groupedCarDataId.json");

// Load flat data
const rawData = JSON.parse(fs.readFileSync(inputFile, "utf8"));

// Counters for unique IDs
let brandCounter = 1;
let modelCounter = 1;
let typeCounter = 1;

// Map to store processed structure
const grouped = [];

// Helper to find or create brand
function getOrCreateBrand(brandName) {
  let brand = grouped.find((b) => b.brandName === brandName);
  if (!brand) {
    brand = {
      brandId: `B${brandCounter++}`,
      brandName,
      models: [],
    };
    grouped.push(brand);
  }
  return brand;
}

// Helper to find or create model
function getOrCreateModel(brand, modelName) {
  let model = brand.models.find((m) => m.modelName === modelName);
  if (!model) {
    model = {
      modelId: `M${modelCounter++}`,
      modelName,
      types: [],
    };
    brand.models.push(model);
  }
  return model;
}

// Process each flat record
rawData.forEach((record) => {
  const brand = getOrCreateBrand(record.brand);
  const model = getOrCreateModel(brand, record.model);

  model.types.push({
    typeId: `T${typeCounter++}`,
    hsn: record.hsn,
    tsn: record.tsn,
    powerKw: record.powerKw,
    powerPs: record.powerPs,
    engineCc: record.engineCc,
    maxWeight: record.maxWeight,
    vehicleClass: record.vehicleClass,
    fuelCode: record.fuelCode,
    axles: record.axles,
    drivenAxles: record.drivenAxles,
    seats: record.seats,
    bodyCode: record.bodyCode,
    tsnAssignmentDate: record.tsnAssignmentDate,
  });
});

// Write output
fs.writeFileSync(outputFile, JSON.stringify(grouped, null, 2));
console.log(`Grouped data written to ${outputFile}`);
