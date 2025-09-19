export interface VehicleEstimate {
  _id?: string; // keep as-is (or use ObjectId if you prefer)
  hsn: string;
  tsn: string;
  year: number;
  km: number;
  priceLow: number | null;
  priceMarket: number | null;
  priceHigh: number | null;
  listingsAnalyzed: number;
  source?: "ai" | "scraper"; // DB doc value (your route stores "ai")
  variant?: string; // ✅ NEW: e.g., "GTI", "M3 Competition"
  createdAt: Date; // stays Date in DB
}
