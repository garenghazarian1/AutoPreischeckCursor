// src/components/ModelFormContainer/ModelFormContext/logic/models.service.ts

/* -------------------------
 *  brand → models (UI lists)
 * ------------------------- */
type ModelsByBrand = Record<string, string[]>;

let _modelsMap: ModelsByBrand | null = null;

async function loadModelsMap(): Promise<ModelsByBrand> {
  if (_modelsMap) return _modelsMap;
  // ✅ typed dynamic import (no 'any')
  const mod = (await import("@/data/models_by_brand.clean.json")) as {
    default: ModelsByBrand;
  };
  _modelsMap = mod.default;
  return _modelsMap;
}

/** All brand slugs (sorted) – e.g. ["abarth","acura","alfa-romeo",…] */
export async function getBrandSlugs(): Promise<string[]> {
  const map = await loadModelsMap();
  return Object.keys(map).sort((a, b) => a.localeCompare(b));
}

/** Models for a given brand slug (sorted) */
export async function getModelsForBrand(slug: string): Promise<string[]> {
  const map = await loadModelsMap();
  const arr = map[slug] ?? [];
  return arr.slice().sort((a, b) => a.localeCompare(b));
}
