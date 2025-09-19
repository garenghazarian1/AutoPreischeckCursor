// src/components/ModelFormContainer/ModelForm/LeistungInput/LeistungInput.tsx
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import styles from "./LeistungInput.module.css";
import { useModelContext } from "@/components/ModelFormContainer/ModelFormContext/ModelFormContext";

interface Props {
  animationDelay?: number;
}

export default function LeistungInput({ animationDelay = 1.5 }: Props) {
  const { state, actions } = useModelContext();
  const unit = (state.powerUnit || "PS") as "PS" | "kW";

  // Suggestions (keep your original steps)
  const BASE_PS = useMemo(
    () => [
      50, 60, 75, 90, 100, 110, 120, 130, 150, 170, 180, 200, 225, 250, 275,
      300, 350, 400, 450, 500,
    ],
    []
  );
  const psToKw = (ps: number) => Math.round(ps * 0.7355);
  const kwToPs = (kw: number) => Math.round(kw / 0.7355);
  const KW_STEPS = useMemo(
    () => Array.from(new Set(BASE_PS.map(psToKw))).sort((a, b) => a - b),
    [BASE_PS]
  );
  const baseOptions = unit === "PS" ? BASE_PS : KW_STEPS;

  // Single-value mode: reuse powerMin; keep powerMax empty
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState<number>(-1);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLUListElement | null>(null);

  const value = state.powerMin || "";
  const num = Number.parseInt(value, 10);

  const setValue = (raw: string) => {
    const clean = raw.replace(/[^\d]/g, "");
    actions.handleFieldChange("powerMin", clean);
    actions.handleFieldChange("powerMax", "");
  };

  // Filtered suggestions while typing
  const suggestions = useMemo(() => {
    if (!value) return baseOptions;
    const n = Number.parseInt(value, 10);
    if (Number.isNaN(n)) return baseOptions;
    // keep nearby values, include exact if present
    const near = baseOptions
      .slice()
      .sort((a, b) => Math.abs(a - n) - Math.abs(b - n))
      .slice(0, 12)
      .sort((a, b) => a - b);
    return near;
  }, [value, baseOptions]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      setOpen(true);
      setHighlight(0);
      return;
    }
    if (!open) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlight((h) => Math.min(h + 1, suggestions.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlight((h) => Math.max(h - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (highlight >= 0 && suggestions[highlight] != null) {
        setValue(String(suggestions[highlight]));
      }
      setOpen(false);
    } else if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
    }
  };

  const onToggleUnit = (next: "PS" | "kW") => {
    if (next === unit) return;
    const converted =
      value && !Number.isNaN(num)
        ? String(next === "kW" ? psToKw(num) : kwToPs(num))
        : "";
    actions.handleFieldChange("powerUnit", next);
    actions.handleFieldChange("powerMin", converted);
    actions.handleFieldChange("powerMax", "");
  };

  const clear = () => {
    actions.handleFieldChange("powerMin", "");
    actions.handleFieldChange("powerMax", "");
    setOpen(false);
    setHighlight(-1);
    inputRef.current?.focus();
  };

  // Close list on outside click
  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      const t = e.target as Node;
      if (!inputRef.current && !listRef.current) return;
      if (inputRef.current?.contains(t) || listRef.current?.contains(t)) {
        return;
      }
      setOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const hint =
    value && !Number.isNaN(num)
      ? `≈ ${unit === "PS" ? psToKw(num) : kwToPs(num)} ${
          unit === "PS" ? "kW" : "PS"
        }`
      : "";

  const listId = "power-suggestions";

  return (
    <motion.div
      className={styles.inputGroup}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: animationDelay }}
    >
      <span className={styles.label}>Leistung</span>

      <div className={styles.rangeRow}>
        {/* Combobox that looks like your old <select> by reusing .input */}
        <div className={styles.inputWrapper} style={{ position: "relative" }}>
          <input
            ref={inputRef}
            type="text"
            inputMode="numeric"
            className={styles.input} // same style as your old <select>
            placeholder={unit === "PS" ? "z. B. 150" : "z. B. 110"}
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setOpen(true);
              setHighlight(0);
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={onKeyDown}
            role="combobox"
            aria-expanded={open}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-haspopup="listbox"
            aria-label={`Leistung in ${unit}`}
          />

          {/* fake chevron to keep the select look */}
          <button
            type="button"
            aria-label="Vorschläge anzeigen"
            className={styles.chevronBtn ?? ""}
            onClick={() => {
              setOpen((o) => !o);
              inputRef.current?.focus();
            }}
            style={{
              position: "absolute",
              right: "0.4rem",
              top: "50%",
              transform: "translateY(-50%)",
              background: "transparent",
              border: 0,
              cursor: "pointer",
              padding: 0,
              lineHeight: 1,
            }}
          >
            ▾
          </button>

          {value && (
            <button
              type="button"
              className={styles.clearIcon}
              onClick={clear}
              aria-label="Leistung zurücksetzen"
              title="Zurücksetzen"
            >
              {"\u274C\uFE0E"}
            </button>
          )}

          {open && suggestions.length > 0 && (
            <ul
              ref={listRef}
              id={listId}
              role="listbox"
              className={styles.menu ?? ""}
              style={{
                position: "absolute",
                zIndex: 20,
                left: 0,
                right: 0,
                top: "calc(100% + 4px)",
                maxHeight: 220,
                overflowY: "auto",
                background: "var(--color-white, #fff)",
                border: "1px solid var(--color-border-light, #e5e7eb)",
                borderRadius: 8,
                boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
                padding: 6,
                margin: 0,
                listStyle: "none",
              }}
            >
              {suggestions.map((v, i) => (
                <li
                  key={`${unit}-${v}`}
                  role="option"
                  aria-selected={i === highlight}
                  onMouseDown={(e) => {
                    e.preventDefault(); // keep focus
                    setValue(String(v));
                    setOpen(false);
                  }}
                  onMouseEnter={() => setHighlight(i)}
                  className={styles.menuItem ?? ""}
                  style={{
                    padding: "8px 10px",
                    borderRadius: 6,
                    background:
                      i === highlight
                        ? "var(--color-bg-soft, #f3f4f6)"
                        : "transparent",
                    cursor: "pointer",
                  }}
                >
                  {v} {unit}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Unit toggle (unchanged look) */}
        <div
          className={styles.unitToggle}
          role="group"
          aria-label="Leistung Einheit"
        >
          <button
            type="button"
            className={`${styles.unitBtn} ${
              unit === "PS" ? styles.active : ""
            }`}
            aria-pressed={unit === "PS"}
            onClick={() => onToggleUnit("PS")}
          >
            PS
          </button>
          <button
            type="button"
            className={`${styles.unitBtn} ${
              unit === "kW" ? styles.active : ""
            }`}
            aria-pressed={unit === "kW"}
            onClick={() => onToggleUnit("kW")}
          >
            kW
          </button>
        </div>
      </div>

      {hint && <div className={styles.hint}>{hint}</div>}
    </motion.div>
  );
}
