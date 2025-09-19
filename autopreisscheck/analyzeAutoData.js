const fs = require("fs");
const path = require("path");

// Load the JSON files
const brands = JSON.parse(
  fs.readFileSync(path.join(__dirname, "data", "brands.json"), "utf-8")
);
const autos = JSON.parse(
  fs.readFileSync(path.join(__dirname, "data", "automobiles.json"), "utf-8")
);
const engines = JSON.parse(
  fs.readFileSync(path.join(__dirname, "data", "engines.json"), "utf-8")
);

// 1. List all brand names
const allBrands = brands.map((b) => ({ id: b.id, name: b.name }));
console.log("\n📌 All Brands:");
console.table(allBrands.slice(0, 20));

// --- You can change these values ---
const selectedBrandId = 1;
const selectedModelId = 1;

// 2. All models for a given brand
const modelsByBrand = autos
  .filter((a) => a.brand_id === selectedBrandId)
  .map((m) => ({ id: m.id, name: m.name }));

console.log(`\n🚗 Models for Brand ID ${selectedBrandId}:`);
console.table(modelsByBrand.slice(0, 20));

// 3. All engine types for a given model
const typesByModel = engines
  .filter((e) => e.automobile_id === selectedModelId)
  .map((t) => ({
    id: t.id,
    engine: t.engine,
    power: t.power,
    fuel: t.fuel,
    transmission: t.transmission,
  }));

console.log(`\n🔧 Types for Model ID ${selectedModelId}:`);
console.table(typesByModel.slice(0, 10));
