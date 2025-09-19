// components/autoValidationForm/HsnContext/logic/useKmDropdown.ts

import { useState, useRef, useEffect, RefObject } from "react";

/**
 * Custom hook to manage the dropdown for KM input.
 * Handles opening/closing, focus/blur, and click-outside logic.
 */
export interface KmDropdownHook {
  showDropdown: boolean;
  setShowDropdown: (value: boolean) => void;
  wrapperRef: RefObject<HTMLDivElement | null>;
  options: string[];
  handleFocus: () => void;
  handleBlur: () => void;
}

/**
 * useKmDropdown manages dropdown state for the KM (kilometer) field.
 * - Controls visibility of dropdown.
 * - Handles click-outside to close.
 * - Exposes a ref for wrapping the input & dropdown.
 */
export function useKmDropdown(): KmDropdownHook {
  const [showDropdown, setShowDropdown] = useState(false);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  // Pre-defined list of kilometer options (as strings)
  const options = [
    "5000",
    "10000",
    "20000",
    "30000",
    "40000",
    "50000",
    "60000",
    "70000",
    "80000",
    "90000",
    "100000",
    "125000",
    "150000",
    "175000",
    "200000",
    "250000",
    "300000",
  ];

  // Blur: closes dropdown after a short delay (allows option click)
  const handleBlur = () => {
    setTimeout(() => setShowDropdown(false), 150);
  };

  // Focus: opens dropdown immediately
  const handleFocus = () => setShowDropdown(true);

  // Close dropdown if user clicks outside the wrapper
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return {
    showDropdown,
    setShowDropdown,
    wrapperRef,
    options,
    handleBlur,
    handleFocus,
  };
}
