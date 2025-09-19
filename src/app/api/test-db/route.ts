import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db(); // Will use "autopreisscheck" from URI
    const test = db.collection("test");

    // Insert a test document
    await test.insertOne({ status: "connected", date: new Date() });

    // Count documents to show it's working
    const count = await test.countDocuments();

    return NextResponse.json({
      message: "MongoDB connected successfully!",
      documentsInTestCollection: count,
    });
  } catch (error) {
    console.error("DB Connection Error:", error);
    return NextResponse.json(
      { error: "Failed to connect to MongoDB" },
      { status: 500 }
    );
  }
}
