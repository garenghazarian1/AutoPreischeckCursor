// src/app/api/hsn-price/route.ts
import { NextRequest, NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";
import type { VehicleEstimate } from "@/types/VehicleEstimate";
import type { Filter } from "mongodb";
import { incUsageDaily, incUsageGlobal } from "@/lib/usage";

// Extract price numbers from AI answer (from price-estimate)
function parseAiAnswer(answer: string) {
  const numbers = [...answer.matchAll(/\d[\d.,]*\s*€?/g)]
    .map((m) => m[0].replace(/[^\d]/g, "")) // remove € and separators
    .map((n) => parseInt(n, 10))
    .filter((n) => !isNaN(n));

  if (numbers.length < 3) return { low: null, market: null, high: null };

  return {
    low: numbers[0] ?? null,
    market: numbers[1] ?? null,
    high: numbers[numbers.length - 1] ?? null,
  };
}

export const runtime = "nodejs";
const ROUTE_NAME = "hsn-price";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { hsn, tsn, km, modelYear, variant } = body as {
      hsn: string;
      tsn: string;
      km: string;
      modelYear?: string;
      variant?: string;
    };

    // sanitize variant (optional)
    const variantTrim = typeof variant === "string" ? variant.trim() : "";
    const variantValid =
      !variantTrim ||
      (variantTrim.length <= 48 &&
        /^[\p{L}\p{N}\s+\-\/.&]+$/u.test(variantTrim));
    const safeVariant = variantValid ? variantTrim : "";

    console.log("[HSN-PRICE] Incoming full body:", body);
    console.log("[HSN-PRICE] Parsed main fields:", {
      hsn,
      tsn,
      km,
      modelYear,
      variant: safeVariant || "(none)",
    });

    if (!hsn || !tsn || !km) {
      console.warn("[HSN-PRICE] Missing fields", { hsn, tsn, km });
      return NextResponse.json(
        { error: "HSN, TSN und KM erforderlich." },
        { status: 400 }
      );
    }

    // Step 1: MongoDB connection
    console.log("[HSN-PRICE] Connecting to MongoDB...");
    const dbClient = await clientPromise.catch((err) => {
      console.error("[HSN-PRICE] MongoDB connection failed:", err);
      throw err;
    });

    const db = dbClient.db("autopreisscheck");
    const estimates = db.collection<VehicleEstimate>("vehicleEstimates");
    console.log("[HSN-PRICE] MongoDB connected.");

    // Step 2: Cache check (include variant if provided)
    const numericKm = parseInt(km, 10);
    const tempYear = /^\d{4}$/.test(modelYear || "")
      ? parseInt(modelYear!, 10)
      : 0;
    const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const cacheQuery: Filter<VehicleEstimate> = {
      hsn,
      tsn,
      year: tempYear,
      km: numericKm,
      createdAt: { $gte: oneWeekAgo },
      ...(safeVariant ? { variant: safeVariant } : {}),
    };

    const cached = await estimates.findOne(cacheQuery).catch((err) => {
      console.error("[HSN-PRICE] MongoDB query failed:", err);
      throw err;
    });

    if (cached) {
      console.log("[HSN-PRICE] Returning cached result for", {
        hsn,
        tsn,
        tempYear,
        numericKm,
        variant: safeVariant || "(none)",
      });

      // count cache hit (daily + all-time)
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

    // Step 3: Forward to price-estimate API
    console.log("[HSN-PRICE] No cache. Calling price-estimate...");
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || new URL(req.url).origin;
    console.log("[HSN-PRICE] Using BASE URL:", baseUrl);

    const aiRes = await fetch(`${baseUrl}/api/price-estimate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...body, variant: safeVariant || undefined }),
    }).catch((err) => {
      console.error("[HSN-PRICE] Fetch to price-estimate failed:", err);
      throw err;
    });

    if (!aiRes.ok) {
      console.error("[HSN-PRICE] price-estimate API error:", aiRes.status);

      // count error (daily + all-time)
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

    const aiData = await aiRes.json();
    console.log("[HSN-PRICE] Received from price-estimate:", aiData);

    // Step 4: Save to DB
    const prices = parseAiAnswer(aiData.answer || "");
    const newEstimate: VehicleEstimate = {
      hsn,
      tsn,
      year:
        typeof aiData.year === "number" && aiData.year > 0
          ? aiData.year
          : tempYear,
      km: numericKm,
      priceLow: prices.low,
      priceMarket: prices.market,
      priceHigh: prices.high,
      listingsAnalyzed: 0,
      source: "ai",
      createdAt: new Date(),
      ...(safeVariant ? { variant: safeVariant } : {}),
    };

    await estimates.insertOne(newEstimate).catch((err) => {
      console.error("[HSN-PRICE] MongoDB insert failed:", err);
      throw err;
    });

    // count AI success (daily + all-time)
    try {
      await incUsageDaily(ROUTE_NAME, "ai");
      await incUsageGlobal(ROUTE_NAME, "ai");
      console.log("[USAGE] counted", { route: ROUTE_NAME, type: "ai" });
    } catch (e) {
      console.error("[USAGE] FAILED to count ai", e);
    }

    return NextResponse.json({
      source: "ai",
      ...newEstimate,
      createdAt: newEstimate.createdAt.toISOString(),
    });
  } catch (error) {
    console.error("[HSN-PRICE] API error (outer catch):", error);

    // count route error (daily + all-time)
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
