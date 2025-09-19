// src/components/ModelFormContainer/ModelForm/ModelInput/ModelInput.tsx
"use client";

import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { motion } from "framer-motion";
import styles from "./ModelInput.module.css";
import { useModelContext } from "@/components/ModelFormContainer/ModelFormContext/ModelFormContext";

export default function ModelInput({
  animationDelay = 0.4,
}: {
  animationDelay?: number;
}) {
  const { state, actions, modelOptions, isModelEnabled } = useModelContext();

  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const [open, setOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);

  // Filter models by the current text in the field
  const filtered = useMemo(() => {
    if (!isModelEnabled) return [];
    const q = state.model.trim().toLowerCase();
    if (!q) return modelOptions;
    return modelOptions.filter((m) => m.toLowerCase().includes(q));
  }, [modelOptions, state.model, isModelEnabled]);

  // Keep activeIdx in range
  useEffect(() => {
    if (filtered.length === 0) {
      setActiveIdx(0);
      return;
    }
    if (activeIdx >= filtered.length) setActiveIdx(0);
  }, [filtered.length, activeIdx]);

  // Close when brand is not enabled
  useEffect(() => {
    if (!isModelEnabled) setOpen(false);
  }, [isModelEnabled]);

  // Close on outside click/touch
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
      actions.handleFieldChange("model", label);
      setOpen(false);
    },
    [actions]
  );

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    actions.handleFieldChange("model", e.target.value);
    if (isModelEnabled) {
      setOpen(true);
      setActiveIdx(0);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isModelEnabled || !filtered.length) return;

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
      if (item) selectOption(item);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  const clear = () => {
    actions.handleFieldChange("model", "");
    setOpen(false);
    setActiveIdx(0);
  };

  const isOpen = open && filtered.length > 0;

  // ✅ New: allow free text (e.g., "320d Touring")
  // Show an error ONLY if the field is empty after submit.
  const isEmpty = !state.model.trim();
  const showError = state.hasSubmitted && isEmpty && !!state.errors.model;

  // "Done" once user provided any non-empty value and no empty-error
  const isDone = state.hasSubmitted && !isEmpty && !showError;

  const activeOptionId =
    isOpen && filtered[activeIdx] ? `model-opt-${activeIdx}` : undefined;

  return (
    <motion.div
      className={styles.inputGroup}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: animationDelay }}
    >
      {/* <label htmlFor="model" className={styles.label}></label> */}

      <div className={styles.inputWrapper} ref={wrapperRef}>
        {/* Fixed-height row anchors input, clear button, and dropdown */}
        <div className={styles.inputRow}>
          <input
            id="model"
            type="text"
            value={state.model}
            onChange={onChange}
            onFocus={() => isModelEnabled && setOpen(true)}
            onKeyDown={onKeyDown}
            className={`${styles.input} ${showError ? styles.inputError : ""}`}
            placeholder={
              isModelEnabled
                ? "Modell: z. B. C-Klasse oder 320d Touring"
                : "Modell: Marke zuerst wählen"
            }
            aria-invalid={showError || undefined}
            aria-describedby={showError ? "model-error" : undefined}
            aria-expanded={isOpen}
            aria-autocomplete="list"
            aria-controls="model-suggestions"
            aria-activedescendant={activeOptionId}
            aria-haspopup="listbox"
            role="combobox"
            disabled={!isModelEnabled}
            autoComplete="off"
          />

          {state.model && (
            <button
              type="button"
              className={styles.clearIcon}
              onMouseDown={(e) => e.preventDefault()}
              onClick={clear}
              aria-label="Modell löschen"
              title="Zurücksetzen"
            >
              {"\u274C\uFE0E"}
            </button>
          )}

          {isOpen && (
            <ul
              id="model-suggestions"
              role="listbox"
              className={styles.dropdown}
            >
              {filtered.map((label, i) => (
                <li
                  key={`${label}-${i}`}
                  id={`model-opt-${i}`}
                  role="option"
                  aria-selected={i === activeIdx}
                  className={`${styles.option} ${
                    i === activeIdx ? styles.optionActive : ""
                  }`}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => selectOption(label)}
                >
                  {label}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Messages below the fixed-height row */}
        {showError ? (
          <p id="model-error" role="alert" className={styles.errorText}>
            {state.errors.model}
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
