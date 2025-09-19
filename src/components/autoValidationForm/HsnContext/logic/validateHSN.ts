// components/autoValidationForm/HsnContext/logic/validateHSN.ts
import type { HSNErrors } from "./types";

/**
 * Validates the HSN form fields.
 * Returns an object with error flags for each field.
 */
export function validateHSN(values: {
  hsn: string;
  tsn: string;
  km: string;
  modelYear: string;
  variant?: string; // optional
}): HSNErrors {
  const hsnValid = /^\d{4}$/.test(values.hsn.trim());

  const tsnTrim = values.tsn.trim().toUpperCase();
  const tsnValid = /^[A-Z0-9]{3}$/.test(tsnTrim) && tsnTrim !== "000"; // ← block "000"

  const kmValid = /^\d+$/.test(values.km.trim());
  const modelYearValid = values.modelYear.trim() !== "";

  // Variant: optional
  const v = (values.variant ?? "").trim();
  let variantValid = true;
  if (v) {
    variantValid = v.length <= 48 && /^[\p{L}\p{N}\s+\-\/.&]+$/u.test(v);
  }

  return {
    hsn: !hsnValid,
    tsn: !tsnValid,
    km: !kmValid,
    modelYear: !modelYearValid,
    variant: !variantValid,
  };
}
