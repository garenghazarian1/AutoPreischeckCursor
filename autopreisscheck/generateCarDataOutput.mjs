import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

// Required for __dirname in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Paths
const dataDir = path.join(__dirname, "data");
const brandsPath = path.join(dataDir, "brands.json");
const autosPath = path.join(dataDir, "automobiles.json");
const enginesPath = path.join(dataDir, "engines.json");
const outputPath = path.join(dataDir, "carDataOutput.json");

try {
  const [brandsRaw, autosRaw, enginesRaw] = await Promise.all([
    fs.readFile(brandsPath, "utf-8"),
    fs.readFile(autosPath, "utf-8"),
    fs.readFile(enginesPath, "utf-8"),
  ]);

  const brands = JSON.parse(brandsRaw);
  const autos = JSON.parse(autosRaw);
  const engines = JSON.parse(enginesRaw);

  const result = brands.map((brand) => {
    const brandModels = autos
      .filter((auto) => auto.brand_id === brand.id)
      .map((model) => {
        const matchingEngines = engines.filter(
          (eng) => eng.automobile_id === model.id
        );

        const types = matchingEngines.map((eng) => {
          const specs = eng.specs || {};

          const engineSpecs = specs["Engine Specs"] || {};
          const transmissionSpecs = specs["Transmission Specs"] || {};

          const power = engineSpecs["Power:"] || "";
          const fuel = engineSpecs["Fuel:"] || "";
          const transmission = transmissionSpecs["Gearbox:"] || "";

          const label = [power, fuel, transmission]
            .filter((s) => typeof s === "string" && s.trim().length > 0)
            .join(" | ");

          return label || "Unbekannter Typ";
        });

        return {
          modelId: model.id,
          modelName: model.name,
          types: types.length > 0 ? types : ["Unbekannter Typ"],
        };
      });

    return {
      brandId: brand.id,
      brandName: brand.name,
      models: brandModels.length > 0 ? brandModels : [],
    };
  });

  await fs.writeFile(outputPath, JSON.stringify(result, null, 2), "utf-8");
  console.log("✅ ES6 car data exported to:", outputPath);
} catch (err) {
  console.error("❌ Error generating car data:", err.message);
}
