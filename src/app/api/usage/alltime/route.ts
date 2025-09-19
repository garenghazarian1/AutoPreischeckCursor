// src/app/api/usage/alltime/route.ts
import { NextRequest, NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

// Full doc shape in DB includes createdAt/updatedAt,
// but we project them out below, so use a light type.
type RowLite = {
  _id: string; // route key (e.g., "model-price-cache", "hsn-price")
  route: string; // same as _id
  total: number;
  ai: number;
  cache: number;
  error: number;
};

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const routeFilter = (searchParams.get("route") || "").trim();

    const client = await clientPromise;
    const coll = client
      .db("autopreisscheck")
      .collection<RowLite>("usageCounters");

    const query = routeFilter ? { _id: routeFilter } : {};
    const rows = await coll
      .find(query, { projection: { createdAt: 0, updatedAt: 0 } })
      .toArray();

    const routes: Record<
      string,
      { total: number; ai: number; cache: number; error: number }
    > = {};
    let grandTotal = 0;

    for (const r of rows) {
      const totals = {
        total: r.total ?? 0,
        ai: r.ai ?? 0,
        cache: r.cache ?? 0,
        error: r.error ?? 0,
      };
      routes[r.route] = totals;
      grandTotal += totals.total;
    }

    return NextResponse.json(
      { routes, grandTotal },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("[USAGE/ALLTIME] error:", err);
    return NextResponse.json(
      { error: "Failed to read all-time usage." },
      { status: 500 }
    );
  }
}
