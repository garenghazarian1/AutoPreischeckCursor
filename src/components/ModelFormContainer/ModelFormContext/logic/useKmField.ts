"use client";

import { useCallback } from "react";
import { useModelContext } from "@/components/ModelFormContainer/ModelFormContext/ModelFormContext";
import { useKmDropdown } from "./useKmDropdown";

/**
 * KM field logic:
 * - numeric-only (max 7 digits)
 * - dropdown open/close
 * - option selection
 * - clear button
 * - exposes hasError for UI
 */
export function useKmField() {
  const { state, actions } = useModelContext();
  const {
    showDropdown,
    setShowDropdown,
    wrapperRef,
    options,
    handleBlur,
    handleFocus,
  } = useKmDropdown();

  const onChange = useCallback(
    (raw: string) => {
      const clean = raw.replace(/\D/g, "").slice(0, 7); // keep digits, max length
      actions.setKm(clean);
    },
    [actions]
  );

  const onSelectOption = useCallback(
    (opt: string) => {
      actions.setKm(opt);
      setShowDropdown(false);
    },
    [actions, setShowDropdown]
  );

  const clear = useCallback(() => actions.setKm(""), [actions]);

  const hasError = !!state.errors.km;

  return {
    value: state.km,
    onChange,
    clear,
    showDropdown,
    handleBlur,
    handleFocus,
    wrapperRef,
    options,
    onSelectOption,
    hasError,
  };
}
