// src/app/api/model-price-cache/route.ts
import { NextRequest, NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";
import type { ModelEstimate } from "@/types/ModelEstimate";
import type { Filter, OptionalUnlessRequiredId } from "mongodb";
import {
  sanitizeVariant,
  computeKmBucket,
  computePowerBucket,
  normalizeFuelType,
  normalizeTransmission,
  normalizeDriveType,
  normalizeVehicleType,
  buildCacheKey,
  normalizeYear,
  parseEuroAnswer,
  normalizeInteriorMaterial,
  normalizeClimateControl,
  normalizeHuValidMin,
} from "@/lib/modelCache";

import { incUsageDaily, incUsageGlobal } from "@/lib/usage";

// NEW: normalize Innen-Extras (case/spacing safe)
function normalizeInteriorExtra(
  v: unknown
):
  | "Alarmanlage"
  | "Ambiente-Beleuchtung"
  | "Android Auto"
  | "Apple CarPlay"
  | "Armlehne"
  | "Beheizbares Lenkrad"
  | "Behindertengerecht"
  | "Bluetooth"
  | "Bordcomputer"
  | "CD-Spieler"
  | "Elektr. Fensterheber"
  | "Elektr. Seitenspiegel"
  | "Elektr. Seitenspiegel anklappbar"
  | "Elektr. Sitzeinstellung"
  | "Elektr. Sitzeinstellung mit Memory-Funktion"
  | "Elektr. Sitzeinstellung, hinten"
  | "Freisprecheinrichtung"
  | "Gepäckraumabtrennung"
  | "Head-Up Display"
  | "Induktionsladen für Smartphones"
  | "Innenspiegel autom. abblendend"
  | "Isofix"
  | "Isofix Beifahrersitz"
  | "Lederlenkrad"
  | "Lordosenstütze"
  | "Massagesitze"
  | "Müdigkeitswarner"
  | "Multifunktionslenkrad"
  | "Musikstreaming integriert"
  | "Navigationssystem"
  | "Notrufsystem"
  | "Radio DAB"
  | "Raucherpaket"
  | "Rechtslenker anzeigen"
  | "Schaltwippen"
  | "Sitzbelüftung"
  | "Sitzheizung"
  | "Sitzheizung hinten"
  | "Skisack"
  | "Soundsystem"
  | "Sportsitze"
  | "Sprachsteuerung"
  | "Standheizung"
  | "Touchscreen"
  | "Tuner / Radio"
  | "TV"
  | "Umklappbarer Beifahrersitz"
  | "USB"
  | "Virtuelle Seitenspiegel"
  | "Volldigitales Kombiinstrument"
  | "Winterpaket"
  | "WLAN / Wifi Hotspot"
  | "" {
  const s = String(v ?? "")
    .trim()
    .toLowerCase();
  if (!s) return "";

  // canonical list → lowercase map
  const CANON = [
    "Alarmanlage",
    "Ambiente-Beleuchtung",
    "Android Auto",
    "Apple CarPlay",
    "Armlehne",
    "Beheizbares Lenkrad",
    "Behindertengerecht",
    "Bluetooth",
    "Bordcomputer",
    "CD-Spieler",
    "Elektr. Fensterheber",
    "Elektr. Seitenspiegel",
    "Elektr. Seitenspiegel anklappbar",
    "Elektr. Sitzeinstellung",
    "Elektr. Sitzeinstellung mit Memory-Funktion",
    "Elektr. Sitzeinstellung, hinten",
    "Freisprecheinrichtung",
    "Gepäckraumabtrennung",
    "Head-Up Display",
    "Induktionsladen für Smartphones",
    "Innenspiegel autom. abblendend",
    "Isofix",
    "Isofix Beifahrersitz",
    "Lederlenkrad",
    "Lordosenstütze",
    "Massagesitze",
    "Müdigkeitswarner",
    "Multifunktionslenkrad",
    "Musikstreaming integriert",
    "Navigationssystem",
    "Notrufsystem",
    "Radio DAB",
    "Raucherpaket",
    "Rechtslenker anzeigen",
    "Schaltwippen",
    "Sitzbelüftung",
    "Sitzheizung",
    "Sitzheizung hinten",
    "Skisack",
    "Soundsystem",
    "Sportsitze",
    "Sprachsteuerung",
    "Standheizung",
    "Touchscreen",
    "Tuner / Radio",
    "TV",
    "Umklappbarer Beifahrersitz",
    "USB",
    "Virtuelle Seitenspiegel",
    "Volldigitales Kombiinstrument",
    "Winterpaket",
    "WLAN / Wifi Hotspot",
  ] as const;

  const MAP: Record<string, (typeof CANON)[number]> = Object.fromEntries(
    CANON.map((c) => [c.toLowerCase(), c])
  );

  return MAP[s] ?? "";
}

export const runtime = "nodejs";
const ROUTE_NAME = "model-price-cache";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    console.log("[MODEL-CACHE] incoming", { url: req.url });

    const brand = (body.brand ?? "").toString().trim();
    const model = (body.model ?? "").toString().trim();
    const kmStr = (body.km ?? "").toString().trim();
    console.log("[MODEL-CACHE] inputs", { brand, model, kmStr });

    if (!brand || !model) {
      return NextResponse.json(
        { error: "Marke und Modell erforderlich." },
        { status: 400 }
      );
    }
    if (!/^\d+$/.test(kmStr)) {
      return NextResponse.json(
        { error: "Kilometerstand muss nur Ziffern enthalten." },
        { status: 400 }
      );
    }

    // Year may come from registrationDate.year or modelYear
    const year = normalizeYear(
      (body?.registrationDate?.year ?? body?.modelYear ?? "").toString()
    );

    const km = parseInt(kmStr, 10);
    const kmBucket = computeKmBucket(km);
    console.log("[MODEL-CACHE] year/km", { year, km, kmBucket });

    // High-impact fields (normalized)
    const fuelType = normalizeFuelType(body.fuelType);
    const transmission = normalizeTransmission(body.transmission);
    const driveType = normalizeDriveType(body.driveType);
    const vehicleType = normalizeVehicleType(body.vehicleType);
    const powerBucket = computePowerBucket(
      body.powerMin,
      body.powerMax,
      body.powerUnit
    );

    // Klimatisierung (radio)
    const climateControl = normalizeClimateControl(body.climateControl);

    // HU mind. gültig (radio)
    const huValidMin = normalizeHuValidMin(body.huValidMin);

    // Innenausstattung (Material) — accept array or single, normalize & dedupe
    const rawInterior: unknown[] = Array.isArray(body.interiorMaterials)
      ? body.interiorMaterials
      : typeof body.interiorMaterial === "string" &&
        body.interiorMaterial.trim()
      ? [body.interiorMaterial]
      : [];

    const interiorMaterials = Array.from(
      new Set(
        rawInterior
          .filter((x: unknown): x is string => typeof x === "string")

          .map(normalizeInteriorMaterial)
          .filter(Boolean)
      )
    ) as (
      | "Alcantara"
      | "Kunstleder"
      | "Stoff"
      | "Teilleder"
      | "Velours"
      | "Vollleder"
      | "Andere"
    )[];

    // Innen-Extras — accept array, normalize & dedupe
    const rawInteriorExtras: unknown[] = Array.isArray(body.interiorExtras)
      ? body.interiorExtras
      : [];

    const interiorExtras = Array.from(
      new Set(
        rawInteriorExtras
          .filter((x: unknown): x is string => typeof x === "string")
          .map(normalizeInteriorExtra)
          .filter(Boolean)
      )
    ) as NonNullable<ModelEstimate["interiorExtras"]>;

    const variant = sanitizeVariant(body.variant);
    console.log("[MODEL-CACHE] features", {
      fuelType,
      transmission,
      driveType,
      vehicleType,
      powerBucket,
      variant,
      interiorMaterials,
      climateControl,
      interiorExtras,
      huValidMin,
    });

    const cacheKey = buildCacheKey({
      brand,
      model,
      year,
      kmBucket,
      fuelType,
      transmission,
      driveType,
      vehicleType,
      powerBucket,
      variant,
    });
    console.log("[MODEL-CACHE] cacheKey", cacheKey);

    // 1) Mongo connection
    const client = await clientPromise;
    const db = client.db("autopreisscheck");
    const estimates = db.collection<ModelEstimate>("modelEstimates");
    console.log("[MODEL-CACHE] db/collection", {
      db: db.databaseName,
      coll: estimates.collectionName,
    });

    // 2) Cache lookup (7 days)
    const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const filter: Filter<ModelEstimate> = {
      cacheKey,
      createdAt: { $gte: oneWeekAgo },
    };
    const cached = await estimates.findOne(filter);
    console.log("[MODEL-CACHE] cacheLookup", { hit: !!cached });

    if (cached) {
      // Count cache hit (daily + all-time)
      try {
        await incUsageDaily(ROUTE_NAME, "cache");
        await incUsageGlobal(ROUTE_NAME, "cache");
        console.log("[USAGE] counted", { route: ROUTE_NAME, type: "cache" });
      } catch (e) {
        console.error("[USAGE] FAILED to count cache", e);
      }

      return NextResponse.json({
        source: "cache",
        ...cached,
        createdAt: cached.createdAt.toISOString(),
      });
    }

    // 3) Forward to /api/model-price with sanitized payload
    const base = process.env.NEXT_PUBLIC_BASE_URL || new URL(req.url).origin;
    console.log("[MODEL-CACHE] calling /api/model-price", { base });

    const forwardPayload = {
      ...body,
      km: String(km),
      modelYear: year ? String(year) : undefined,
      variant: variant || undefined,
      interiorMaterials: interiorMaterials.length
        ? interiorMaterials
        : undefined,
      climateControl: climateControl || undefined,
      interiorExtras: interiorExtras.length ? interiorExtras : undefined,
      huValidMin: huValidMin || undefined,
    };

    const aiRes = await fetch(`${base}/api/model-price`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(forwardPayload),
    });

    if (!aiRes.ok) {
      const txt = await aiRes.text().catch(() => "");
      console.error("[MODEL-CACHE] model-price FAILED", {
        status: aiRes.status,
        txt,
      });

      // Count error (daily + all-time)
      try {
        await incUsageDaily(ROUTE_NAME, "error");
        await incUsageGlobal(ROUTE_NAME, "error");
        console.log("[USAGE] counted", { route: ROUTE_NAME, type: "error" });
      } catch (e) {
        console.error("[USAGE] FAILED to count error", e);
      }

      return NextResponse.json(
        { error: "Fehler beim Abrufen der Bewertung." },
        { status: aiRes.status }
      );
    }

    const aiData = (await aiRes.json()) as { answer?: string; year?: number };
    console.log("[MODEL-CACHE] model-price OK", aiData);

    const prices = parseEuroAnswer(aiData.answer || "");

    const doc: ModelEstimate = {
      brand,
      model,
      year:
        typeof aiData.year === "number" && aiData.year > 0 ? aiData.year : year,
      km,
      priceLow: prices.low,
      priceMarket: prices.market,
      priceHigh: prices.high,
      listingsAnalyzed: 0,
      source: "ai",
      createdAt: new Date(),
      variant: variant || undefined,
      interiorMaterials: interiorMaterials.length
        ? interiorMaterials
        : undefined,
      climateControl: climateControl || undefined,
      interiorExtras: interiorExtras.length ? interiorExtras : undefined,
      huValidMin: huValidMin || undefined,

      cacheKey,
      kmBucket,
      powerBucket,
      fuelType: fuelType || undefined,
      transmission: transmission || undefined,
      driveType: driveType || undefined,
      vehicleType: vehicleType || undefined,
    };

    const toInsert: OptionalUnlessRequiredId<ModelEstimate> = doc;
    const ins = await estimates.insertOne(toInsert);
    console.log("[MODEL-CACHE] inserted", {
      insertedId: ins.insertedId,
      db: db.databaseName,
      coll: estimates.collectionName,
    });

    // Count AI success (daily + all-time)
    try {
      await incUsageDaily(ROUTE_NAME, "ai");
      await incUsageGlobal(ROUTE_NAME, "ai");
      console.log("[USAGE] counted", { route: ROUTE_NAME, type: "ai" });
    } catch (e) {
      console.error("[USAGE] FAILED to count ai", e);
    }

    return NextResponse.json({
      source: "ai",
      ...doc,
      createdAt: doc.createdAt.toISOString(),
    });
  } catch (err) {
    console.error("[MODEL-PRICE-CACHE] error:", err);

    // Count route error (daily + all-time)
    try {
      await incUsageDaily(ROUTE_NAME, "error");
      await incUsageGlobal(ROUTE_NAME, "error");
      console.log("[USAGE] counted", { route: ROUTE_NAME, type: "error" });
    } catch (e) {
      console.error("[USAGE] FAILED to count error (outer catch)", e);
    }

    return NextResponse.json(
      { error: "Fehler beim Verarbeiten." },
      { status: 500 }
    );
  }
}
