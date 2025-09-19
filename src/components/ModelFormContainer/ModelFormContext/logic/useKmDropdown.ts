// Reusable KM dropdown logic (visibility, focus/blur, click-outside)
import { useState, useRef, useEffect, RefObject } from "react";

export interface KmDropdownHook {
  showDropdown: boolean;
  setShowDropdown: (value: boolean) => void;
  wrapperRef: RefObject<HTMLDivElement | null>;
  options: string[];
  handleFocus: () => void;
  handleBlur: () => void;
}

/**
 * Manages dropdown state for the KM (kilometer) field.
 * - Controls visibility (focus/blur)
 * - Click-outside to close
 * - Exposes wrapper ref
 *
 * Pass a custom options array if you need to override the defaults.
 */
export function useKmDropdown(customOptions?: string[]): KmDropdownHook {
  const [showDropdown, setShowDropdown] = useState(false);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  // Default km suggestions (as strings)
  const defaultOptions = [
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

  const options = customOptions ?? defaultOptions;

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
