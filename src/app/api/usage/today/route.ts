// src/app/api/usage/today/route.ts
import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

type UsageSource = "ai" | "cache" | "error";

type UsageRow = {
  _id: string;
  date: string; // "YYYY-MM-DD" (UTC)
  route: string; // e.g., "model-price-cache" | "hsn-price"
  source: UsageSource;
  count: number;
  createdAt: Date;
  updatedAt: Date;
};

type Counters = {
  total: number;
  ai: number;
  cache: number;
  error: number;
};

function todayUTC(): string {
  const d = new Date();
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export const runtime = "nodejs";

export async function GET() {
  try {
    const date = todayUTC();

    const client = await clientPromise;
    const coll = client
      .db("autopreisscheck")
      .collection<UsageRow>("usageStats");

    const rows = await coll.find({ date }).toArray();

    const routes: Record<string, Counters> = {};
    let grandTotal = 0;

    for (const r of rows) {
      if (!routes[r.route])
        routes[r.route] = { total: 0, ai: 0, cache: 0, error: 0 };
      routes[r.route].total += r.count;
      if (r.source === "ai") routes[r.route].ai += r.count;
      if (r.source === "cache") routes[r.route].cache += r.count;
      if (r.source === "error") routes[r.route].error += r.count;

      grandTotal += r.count;
    }

    return NextResponse.json({ date, routes, grandTotal });
  } catch (err) {
    console.error("[USAGE/TODAY] error:", err);
    return NextResponse.json(
      { error: "Failed to read usage." },
      { status: 500 }
    );
  }
}
