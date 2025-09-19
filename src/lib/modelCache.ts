/** Sanitize short free-text variant (e.g., GTI, AMG 63). */
export function sanitizeVariant(raw: unknown): string {
  const v = typeof raw === "string" ? raw.trim() : "";
  if (!v) return "";
  if (v.length > 48) return "";
  // ASCII allowlist to avoid Unicode regex issues; extend later if needed
  return /^[A-Za-z0-9 +\-\/.&]+$/.test(v) ? v : "";
}

function dedupeVariantAgainstModel(model: string, variant: string): string {
  if (!variant) return "";
  const NM = normalizeKeyPart(model); // e.g., "GOLF_GTI"
  const NV = normalizeKeyPart(variant); // e.g., "GTI"
  const modelTokens = NM.split(/[^A-Z0-9]+/).filter(Boolean);
  const variantTokens = NV.split(/[^A-Z0-9]+/).filter(Boolean);
  const covered = variantTokens.every((t) => modelTokens.includes(t));
  return covered ? "" : variant;
}

/** Uppercase, collapse whitespace, transliterate de chars, keep safe symbols for key parts. */
export function normalizeKeyPart(s: string): string {
  const de = s
    .trim()
    .replace(/\s+/g, " ")
    .replace(/[äÄ]/g, "ae")
    .replace(/[öÖ]/g, "oe")
    .replace(/[üÜ]/g, "ue")
    .replace(/ß/g, "ss");
  return de
    .toUpperCase()
    .replace(/\s+/g, "_")
    .replace(/[^A-Z0-9_+./&-]/g, "");
}

/** Map km to coarse buckets to improve cache reuse. */
export function computeKmBucket(kmNum: number): string {
  const n = Math.max(0, Math.min(1_000_000, Math.floor(Number(kmNum) || 0)));
  if (n <= 30_000) return "0-30k";
  if (n <= 60_000) return "30-60k";
  if (n <= 90_000) return "60-90k";
  if (n <= 110_000) return "90-110k";
  if (n <= 140_000) return "110-140k";
  if (n <= 180_000) return "140-180k";
  if (n <= 220_000) return "180-220k";
  return "220k+";
}

function toPS(value: unknown, unit: "PS" | "KW"): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return NaN;
  return unit === "KW" ? Math.round(num * 1.3596) : Math.round(num);
}

/** Derive a power bucket (in PS). Accepts PS/kW min/max. */
export function computePowerBucket(
  powerMinRaw?: unknown,
  powerMaxRaw?: unknown,
  powerUnitRaw?: unknown
): string {
  const unit = (
    typeof powerUnitRaw === "string" ? powerUnitRaw : "PS"
  ).toUpperCase() as "PS" | "KW";
  const min = toPS(powerMinRaw, unit);
  const max = toPS(powerMaxRaw, unit);

  let base = NaN;
  if (Number.isFinite(max)) base = max;
  else if (Number.isFinite(min)) base = min;

  if (!Number.isFinite(base)) return "UNK";

  const ps = Math.max(40, Math.min(1200, base));
  if (ps <= 89) return "60-89";
  if (ps <= 109) return "90-109";
  if (ps <= 129) return "110-129";
  if (ps <= 149) return "130-149";
  if (ps <= 179) return "150-179";
  if (ps <= 219) return "180-219";
  if (ps <= 259) return "220-259";
  return "260+";
}

/** Normalize fuel types into a small closed set for keys. */
export function normalizeFuelType(v: unknown): string {
  const s = String(v ?? "")
    .trim()
    .toLowerCase();
  if (!s) return "";

  // Benzin / Otto / Super / E5 / E10
  if (/^(benzin|otto|gasoline|petrol)$/.test(s) || /\b(super|e10|e5)\b/.test(s))
    return "BENZIN";

  // Diesel
  if (/^diesel$/.test(s)) return "DIESEL";

  // Plug-in hybrids
  if (/^(phev|plug|plug-?in)/.test(s) || /\bplug-?in\b/.test(s)) return "PHEV";

  // Other hybrids
  if (
    /^(hybrid|vollhybrid|mild)/.test(s) ||
    /(diesel-?hybrid|benz(in)?-?hybrid)/.test(s)
  )
    return "HYBRID";

  // Battery electric
  if (/^(elektr|electric|ev)/.test(s)) return "ELEKTRO";

  // LPG / CNG (catch “Autogas (LPG)”, “Erdgas (CNG)”, etc.)
  if (/(autogas|lpg)/.test(s) || /(erdgas|cng)/.test(s) || /\bgas\b/.test(s))
    return "LPG/CNG";

  return "";
}

/** Normalize transmission. */
export function normalizeTransmission(v: unknown): string {
  const s = String(v ?? "")
    .trim()
    .toLowerCase();
  if (!s) return "";
  if (/(auto|dsg|tiptronic|s-?tronic|multitronic|cvt|powershift)/.test(s))
    return "AUTOMATIK";
  if (/(manu|schalt)/.test(s)) return "MANUELL";
  return "";
}

/** Normalize drive type. */
export function normalizeDriveType(v: unknown): string {
  const s = String(v ?? "")
    .trim()
    .toLowerCase();
  if (!s) return "";
  if (/^(fwd|front|vorn)/.test(s)) return "FWD";
  if (/^(rwd|heck|rear)/.test(s)) return "RWD";
  if (/(awd|4x4|allrad)/.test(s)) return "AWD";
  return "";
}

/** Normalize body/vehicle type into a key part. */
export function normalizeVehicleType(v: unknown): string {
  const s = String(v ?? "").trim();
  if (!s) return "";
  return normalizeKeyPart(s); // e.g., "SUV", "KOMBI", "LIMOUSINE"
}

/** Normalize Innenausstattung (Material) to a closed set (case/spacing tolerant). */
export function normalizeInteriorMaterial(
  v: unknown
):
  | "Alcantara"
  | "Kunstleder"
  | "Stoff"
  | "Teilleder"
  | "Velours"
  | "Vollleder"
  | "Andere"
  | "" {
  const s = String(v ?? "")
    .trim()
    .toLowerCase();
  switch (s) {
    case "alcantara":
      return "Alcantara";
    case "kunstleder":
      return "Kunstleder";
    case "stoff":
      return "Stoff";
    case "teilleder":
      return "Teilleder";
    case "velours":
      return "Velours";
    case "vollleder":
      return "Vollleder";
    case "andere":
    case "sonstiges":
    case "other":
      return "Andere";
    default:
      return "";
  }
}

// Normalize Klimatisierung (case/spacing tolerant)
export type ClimateControl =
  | "Keine Klimaanlage oder -automatik"
  | "Klimaanlage oder -automatik"
  | "Klimaautomatik"
  | "2-Zonen-Klimaautomatik"
  | "3-Zonen-Klimaautomatik"
  | "4-Zonen-Klimaautomatik"
  | "";

export function normalizeClimateControl(v: unknown): ClimateControl {
  const s = String(v ?? "")
    .trim()
    .toLowerCase();
  if (!s) return "";

  const exact: Record<string, Exclude<ClimateControl, "">> = {
    "keine klimaanlage oder -automatik": "Keine Klimaanlage oder -automatik",
    "klimaanlage oder -automatik": "Klimaanlage oder -automatik",
    klimaautomatik: "Klimaautomatik",
    "2-zonen-klimaautomatik": "2-Zonen-Klimaautomatik",
    "3-zonen-klimaautomatik": "3-Zonen-Klimaautomatik",
    "4-zonen-klimaautomatik": "4-Zonen-Klimaautomatik",
  };
  if (exact[s]) return exact[s];

  if (/^keine/.test(s)) return "Keine Klimaanlage oder -automatik";
  if (/^klimaanlage/.test(s)) return "Klimaanlage oder -automatik";
  if (/^klimaauto/.test(s)) return "Klimaautomatik";
  if (/^2/.test(s) || /2[-\s]?zonen/.test(s)) return "2-Zonen-Klimaautomatik";
  if (/^3/.test(s) || /3[-\s]?zonen/.test(s)) return "3-Zonen-Klimaautomatik";
  if (/^4/.test(s) || /4[-\s]?zonen/.test(s)) return "4-Zonen-Klimaautomatik";

  return "";
}

// HU mind. gültig (radio) – normalize to a closed set or ""
export type HuValidMin =
  | "Neu"
  | "3 Monate"
  | "6 Monate"
  | "9 Monate"
  | "12 Monate"
  | "18 Monate"
  | "";

export function normalizeHuValidMin(v: unknown): HuValidMin {
  const s = String(v ?? "")
    .trim()
    .toLowerCase();
  if (!s || s === "beliebig") return "";
  if (/^neu/.test(s)) return "Neu";
  if (/^3/.test(s) || /3\s*mon/.test(s)) return "3 Monate";
  if (/^6/.test(s) || /6\s*mon/.test(s)) return "6 Monate";
  if (/^9/.test(s) || /9\s*mon/.test(s)) return "9 Monate";
  if (/^(12|1\s*jahr|1jahr|1\s*jr)/.test(s) || /12\s*mon/.test(s))
    return "12 Monate";
  if (/^(18|1\.5\s*jahre|1,5\s*jahre|eineinhalb)/.test(s) || /18\s*mon/.test(s))
    return "18 Monate";
  return "";
}

/** Deterministic cache key from high-impact pieces. */
export function buildCacheKey(parts: {
  brand: string;
  model: string;
  year: number; // 0 if unknown
  kmBucket: string;
  fuelType?: string;
  transmission?: string;
  driveType?: string;
  vehicleType?: string;
  powerBucket?: string;
  variant?: string;
}): string {
  const B = normalizeKeyPart(parts.brand);
  const M = normalizeKeyPart(parts.model);
  const Y = Number.isFinite(parts.year) ? parts.year : 0;
  const K = parts.kmBucket || "UNK";
  const F = parts.fuelType || "-";
  const T = parts.transmission || "-";
  const D = parts.driveType || "-";
  const VT = parts.vehicleType ? normalizeKeyPart(parts.vehicleType) : "-";
  const P = parts.powerBucket || "UNK";
  const dedupedVariant = dedupeVariantAgainstModel(
    parts.model,
    parts.variant || ""
  );
  const V = dedupedVariant ? normalizeKeyPart(dedupedVariant) : "-";
  return `${B}|${M}|Y:${Y}|K:${K}|F:${F}|T:${T}|D:${D}|VT:${VT}|P:${P}|V:${V}`;
}

/** Parse/model a year string; clamp to valid bounds; return 0 if unknown. */
export function normalizeYear(rawYear?: unknown): number {
  const y =
    typeof rawYear === "string"
      ? parseInt(rawYear.trim(), 10)
      : Number(rawYear);
  const currentYear = new Date().getFullYear();
  if (!Number.isFinite(y)) return 0;
  return y >= 1970 && y <= currentYear + 1 ? y : 0;
}

/** Extract euro integers from a formatted AI string answer. */
export function parseEuroAnswer(answer: string): {
  low: number | null;
  market: number | null;
  high: number | null;
} {
  const numbers = [...answer.matchAll(/\d[\d.,]*\s*€?/g)]
    .map((m) => m[0].replace(/[^\d]/g, ""))
    .map((n) => parseInt(n, 10))
    .filter((n) => Number.isFinite(n));
  if (numbers.length < 3) return { low: null, market: null, high: null };
  return {
    low: numbers[0] ?? null,
    market: numbers[1] ?? null,
    high: numbers[numbers.length - 1] ?? null,
  };
}
