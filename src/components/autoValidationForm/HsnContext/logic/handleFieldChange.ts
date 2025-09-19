// components/autoValidationForm/HsnContext/logic/handleFieldChange.ts

import type { HSNField, HSNErrors, HSNAction } from "./types";

/**
 * Handles updates to any HSN form field (context version).
 * - Normalizes input (digits only, uppercase, etc.)
 * - Uses context dispatch for all state changes
 */
export function handleFieldChange(
  field: HSNField,
  value: string,
  dispatch: React.Dispatch<HSNAction>
) {
  let normalized = value;

  // Normalize input by field
  if (field === "hsn") {
    normalized = value.replace(/\D/g, "").slice(0, 4);
  } else if (field === "tsn") {
    normalized = value
      .replace(/[^a-zA-Z0-9]/g, "")
      .slice(0, 3)
      .toUpperCase();
  } else if (field === "kmHSN") {
    normalized = value.replace(/\D/g, "");
  } else if (field === "modelYear") {
    normalized = value.trim();
  }

  if (
    field === "hsn" ||
    field === "tsn" ||
    field === "kmHSN" ||
    field === "modelYear"
  ) {
    dispatch({
      type: "UPDATE_FIELD",
      field,
      value: normalized,
    });

    // Clear the corresponding error
    dispatch({
      type: "SET_ERRORS_PARTIAL",
      errors: { [field]: false } as Partial<HSNErrors>,
    });
  } else if (
    field === "registrationDay" ||
    field === "registrationMonth" ||
    field === "registrationYear"
  ) {
    const part = field.replace("registration", "").toLowerCase() as
      | "day"
      | "month"
      | "year";
    dispatch({
      type: "UPDATE_REGISTRATION_PART",
      part,
      value: normalized,
    });

    // Registration fields usually don't have validation errors, but add if needed
  }
}
