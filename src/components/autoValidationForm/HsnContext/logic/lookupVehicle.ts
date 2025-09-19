// components/autoValidationForm/HsnContext/logic/lookupVehicle.ts

import hsnTsnData from "@/data/HSN-TSN-2024.json";
import carDataPs from "@/data/carDataPS.json";
import type { CombinedVehicleInfo, VehicleInfo, CarDataInfo } from "./types";

/**
 * Looks up a vehicle by HSN + TSN across both datasets.
 * Returns a CombinedVehicleInfo object or null if not found.
 */
export function lookupVehicle(
  hsn: string,
  tsn: string
): CombinedVehicleInfo | null {
  const normalizedHsn = hsn.trim().toUpperCase();
  const normalizedTsn = tsn.trim().toUpperCase();

  const basic = (hsnTsnData as VehicleInfo[]).find(
    (item) => item && item.hsn === normalizedHsn && item.tsn === normalizedTsn
  );

  const carData = (carDataPs as CarDataInfo[]).find(
    (item) => item && item.hsn === normalizedHsn && item.tsn === normalizedTsn
  );

  if (!basic && !carData) return null;

  return {
    hsn: normalizedHsn,
    tsn: normalizedTsn,
    brand: basic?.brand || carData?.brand || "",
    model: basic?.model || carData?.model || "",
    count: basic?.count ?? 0,
    manufacturer: carData?.manufacturer ?? "",
    fuelCode: carData?.fuelCode ?? "",
    powerKw: carData?.powerKw ?? 0,
    powerPs: carData?.powerPs ?? 0,
    engineCc: carData?.engineCc ?? 0,
    axles: carData?.axles ?? 0,
    drivenAxles: carData?.drivenAxles ?? 0,
    seats: carData?.seats ?? 0,
    maxWeight: carData?.maxWeight ?? 0,
    tsnAssignmentDate: carData?.tsnAssignmentDate ?? "",
    vehicleClass: carData?.vehicleClass ?? "",
    bodyCode: carData?.bodyCode ?? "",
  };
}
