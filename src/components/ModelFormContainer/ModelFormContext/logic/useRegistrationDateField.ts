"use client";

import { useMemo, useCallback } from "react";
import { useModelContext } from "@/components/ModelFormContainer/ModelFormContext/ModelFormContext";

interface Options {
  minYear?: number; // default 1970
  maxYear?: number; // default current year
  requireYear?: boolean; // default true
}

/**
 * Isolates ALL logic for Erstzulassung (month/year):
 * - provides month/year option lists
 * - updates month/year independently
 * - clear helper
 * - simple validity flag (year required by default)
 */
export function useRegistrationDateField(opts: Options = {}) {
  const { state, actions } = useModelContext();
  const { registrationDate } = state;

  const minYear = opts.minYear ?? 1970;
  const maxYear = opts.maxYear ?? new Date().getFullYear();
  const requireYear = opts.requireYear ?? true;

  const months = useMemo(
    () => Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, "0")),
    []
  );

  const years = useMemo(
    () =>
      Array.from({ length: maxYear - minYear + 1 }, (_, i) =>
        String(maxYear - i)
      ),
    [minYear, maxYear]
  );

  const setMonth = useCallback(
    (month: string) => {
      actions.setRegistrationDate(month, registrationDate.year);
    },
    [actions, registrationDate.year]
  );

  const setYear = useCallback(
    (year: string) => {
      actions.setRegistrationDate(registrationDate.month, year);
    },
    [actions, registrationDate.month]
  );

  const clear = useCallback(() => {
    actions.setRegistrationDate("", "");
  }, [actions]);

  const hasError = requireYear && !registrationDate.year;

  return {
    value: registrationDate, // { month, year }
    months,
    years,
    setMonth,
    setYear,
    clear,
    hasError,
  };
}
