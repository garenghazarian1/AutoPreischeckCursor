// src/components/ModelFormContainer/ModelForm/BrandInput/BrandInput.tsx
"use client";

import { useEffect, useMemo, useState, useCallback, useRef } from "react";
import { motion } from "framer-motion";
import styles from "./BrandInput.module.css";
import { useModelContext } from "@/components/ModelFormContainer/ModelFormContext/ModelFormContext";

type ModelsByBrand = Record<string, string[]>;

function prettyFromSlug(slug: string) {
  return slug
    .split("-")
    .map((p) => (p ? p[0].toUpperCase() + p.slice(1) : p))
    .join(" ");
}

export default function BrandInput({
  animationDelay = 0.2,
}: {
  animationDelay?: number;
}) {
  const { state, actions } = useModelContext();

  // Load brand list (keys) once, lazily, client-side
  const [brandSlugs, setBrandSlugs] = useState<string[]>([]);
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const mod = (await import("@/data/models_by_brand.clean.json")) as {
          default: ModelsByBrand;
        };
        const keys = Object.keys(mod.default);
        if (mounted) setBrandSlugs(keys);
      } catch (e) {
        console.error("Failed to load models_by_brand.clean.json", e);
        if (mounted) setBrandSlugs([]);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const brandOptions = useMemo(
    () =>
      brandSlugs
        .slice()
        .sort((a, b) => a.localeCompare(b))
        .map((slug) => ({ slug, label: prettyFromSlug(slug) })),
    [brandSlugs]
  );

  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const [open, setOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);

  const filtered = useMemo(() => {
    const q = state.brand.trim().toLowerCase();
    return q
      ? brandOptions.filter((o) => o.label.toLowerCase().includes(q))
      : brandOptions;
  }, [brandOptions, state.brand]);

  // keep activeIdx valid
  useEffect(() => {
    if (filtered.length === 0) {
      setActiveIdx(0);
      return;
    }
    if (activeIdx >= filtered.length) setActiveIdx(0);
  }, [filtered.length, activeIdx]);

  // close on outside click/touch
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node;
      if (wrapperRef.current && !wrapperRef.current.contains(target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("touchstart", onDown, { passive: true });
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("touchstart", onDown);
    };
  }, [open]);

  const selectOption = useCallback(
    (label: string) => {
      actions.handleFieldChange("brand", label);
      setOpen(false);
    },
    [actions]
  );

  const onBrandChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    actions.handleFieldChange("brand", e.target.value);
    setOpen(true);
    setActiveIdx(0);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!filtered.length) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActiveIdx((i) => (i + 1) % filtered.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setOpen(true);
      setActiveIdx((i) => (i - 1 + filtered.length) % filtered.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const item = filtered[activeIdx];
      if (item) selectOption(item.label);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  const clear = () => {
    actions.handleFieldChange("brand", "");
    setOpen(false);
    setActiveIdx(0);
  };

  const isOpen = open && filtered.length > 0;

  // 🔴 show red border only after first submit
  const hasError = state.hasSubmitted && !!state.errors.brand;

  // "Done" state: only after submit + valid match
  const isValidBrand = brandOptions.some((o) => o.label === state.brand);
  const isDone =
    state.hasSubmitted && !!state.brand.trim() && !hasError && isValidBrand;

  const activeOptionId =
    isOpen && filtered[activeIdx]
      ? `brand-opt-${filtered[activeIdx].slug}`
      : undefined;

  return (
    <motion.div
      className={styles.inputGroup}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: animationDelay }}
    >
      {/* <label htmlFor="brand" className={styles.label}></label> */}

      <div className={styles.inputWrapper} ref={wrapperRef}>
        {/* Fixed-height row anchors input, clear button, and dropdown */}
        <div className={styles.inputRow}>
          <input
            id="brand"
            type="text"
            value={state.brand}
            onChange={onBrandChange}
            onFocus={() => setOpen(true)}
            onKeyDown={onKeyDown}
            className={`${styles.input} ${hasError ? styles.inputError : ""}`}
            placeholder="  Marke: z. B. Audi"
            aria-invalid={hasError || undefined}
            aria-describedby={hasError ? "brand-error" : undefined}
            aria-expanded={isOpen}
            aria-autocomplete="list"
            aria-controls="brand-suggestions"
            aria-activedescendant={activeOptionId}
            role="combobox"
            autoComplete="off"
          />

          {state.brand && (
            <button
              type="button"
              className={styles.clearIcon}
              onMouseDown={(e) => e.preventDefault()}
              onClick={clear}
              aria-label="Marke löschen"
              title="Zurücksetzen"
            >
              {"\u274C\uFE0E"}
            </button>
          )}

          {isOpen && (
            <ul
              id="brand-suggestions"
              role="listbox"
              className={styles.dropdown}
            >
              {filtered.map((o, i) => (
                <li
                  key={o.slug}
                  id={`brand-opt-${o.slug}`}
                  role="option"
                  aria-selected={i === activeIdx}
                  className={`${styles.option} ${
                    i === activeIdx ? styles.optionActive : ""
                  }`}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => selectOption(o.label)}
                >
                  {o.label}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Messages below the fixed-height row */}
        {hasError ? (
          <p
            id="brand-error"
            role="alert"
            className={styles.errorText}
            aria-live="polite"
          >
            {state.errors.brand}
          </p>
        ) : isDone ? (
          <p aria-live="polite" className={styles.doneText}>
            ✓
          </p>
        ) : null}
      </div>
    </motion.div>
  );
}
