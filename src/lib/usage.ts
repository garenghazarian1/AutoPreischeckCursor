// src/lib/usage.ts
import clientPromise from "@/lib/mongodb";

export type UsageSource = "ai" | "cache" | "error";

/** Daily docs: one per (date, route, source). */
type UsageDocDaily = {
  _id: string;
  date: string;
  route: string;
  source: UsageSource;
  count: number;
  createdAt: Date;
  updatedAt: Date;
};

/** Global docs: one per route, accumulates all time. */
type UsageDocGlobal = {
  _id: string; // route key
  route: string;
  total: number;
  ai: number;
  cache: number;
  error: number;
  createdAt: Date;
  updatedAt: Date;
};

function todayUTC(): string {
  const d = new Date();
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export async function incUsageDaily(route: string, source: UsageSource) {
  const client = await clientPromise;
  const coll = client
    .db("autopreisscheck")
    .collection<UsageDocDaily>("usageStats");

  const date = todayUTC();
  const _id = `${date}|${route}|${source}`;

  const res = await coll.updateOne(
    { _id },
    {
      $inc: { count: 1 },
      $setOnInsert: { date, route, source, createdAt: new Date() },
      $set: { updatedAt: new Date() },
    },
    { upsert: true }
  );

  if (process.env.NODE_ENV !== "production") {
    console.log("[USAGE] incUsageDaily OK", {
      db: coll.dbName,
      coll: coll.collectionName,
      _id,
      matched: res.matchedCount,
      modified: res.modifiedCount,
      upsertedId: res.upsertedId ?? null,
    });
  }
}

export async function incUsageGlobal(route: string, source: UsageSource) {
  const client = await clientPromise;
  const coll = client
    .db("autopreisscheck")
    .collection<UsageDocGlobal>("usageCounters");

  const inc: { total: number; ai?: number; cache?: number; error?: number } = {
    total: 1,
  };
  if (source === "ai") inc.ai = 1;
  if (source === "cache") inc.cache = 1;
  if (source === "error") inc.error = 1;

  if (process.env.NODE_ENV !== "production") {
    console.log("[USAGE] incUsageGlobal START", {
      db: coll.dbName,
      coll: coll.collectionName,
      route,
      source,
      inc,
    });
  }

  try {
    const res = await coll.updateOne(
      { _id: route },
      {
        $inc: inc,
        // IMPORTANT: don't seed numeric fields here; let $inc create them
        $setOnInsert: {
          _id: route,
          route,
          createdAt: new Date(),
        },
        $set: { updatedAt: new Date() },
      },
      { upsert: true }
    );

    if (process.env.NODE_ENV !== "production") {
      console.log("[USAGE] incUsageGlobal OK", {
        db: coll.dbName,
        coll: coll.collectionName,
        route,
        matched: res.matchedCount,
        modified: res.modifiedCount,
        upsertedId: res.upsertedId ?? null,
      });
    }
  } catch (e) {
    console.error("[USAGE] incUsageGlobal ERROR", {
      route,
      source,
      error: String(e),
    });
    throw e;
  }
}
