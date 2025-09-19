// components/autoValidationForm/HsnContext/logic/buildRegistrationDate.ts

import type { RegistrationDateParts } from "./types";

export function buildRegistrationDate(parts: RegistrationDateParts): string {
  const { day, month, year } = parts;
  if (day && month && year) {
    return `${year.padStart(4, "0")}-${month.padStart(2, "0")}-${day.padStart(
      2,
      "0"
    )}`;
  }
  return "";
}
