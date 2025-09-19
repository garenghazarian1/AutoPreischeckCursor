// lib/mongodb.ts
import { MongoClient } from "mongodb";
import type { VehicleEstimate } from "@/types/VehicleEstimate";

const uri = process.env.MONGODB_URI;
if (!uri) {
  throw new Error("Please add your MongoDB URI to .env.local");
}

// Extract DB name from URI (fallback to "autopreisscheck")
const dbName = uri.split("/").pop() || "autopreisscheck";

let client: MongoClient;
let clientPromise: Promise<MongoClient>;

// Cache the connection in development
declare global {
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

if (process.env.NODE_ENV === "development") {
  if (!global._mongoClientPromise) {
    client = new MongoClient(uri);
    global._mongoClientPromise = client.connect();
  }
  clientPromise = global._mongoClientPromise;
} else {
  client = new MongoClient(uri);
  clientPromise = client.connect();
}

/** Get the `vehicle_estimates` collection (typed) */
export async function getVehicleEstimatesCollection() {
  const client = await clientPromise;
  const db = client.db(dbName);
  return db.collection<VehicleEstimate>("vehicle_estimates");
}

export default clientPromise;
