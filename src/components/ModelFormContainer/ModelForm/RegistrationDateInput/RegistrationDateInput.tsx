// src/components/ModelFormContainer/ModelForm/RegistrationDateInput/RegistrationDateInput.tsx
"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import styles from "./RegistrationDateInput.module.css";
import { useModelContext } from "@/components/ModelFormContainer/ModelFormContext/ModelFormContext";

interface Props {
  animationDelay?: number;
}

export default function RegistrationDateInput({
  animationDelay = 0.95,
}: Props) {
  const { state, actions } = useModelContext();
  const { registrationDate } = state;

  const wrapRef = useRef<HTMLDivElement | null>(null);

  const currentYear = new Date().getFullYear();
  const startYear = 1970;
  const endYear = currentYear;

  const monthList = useMemo(
    () => Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, "0")),
    []
  );
  const yearList = useMemo(
    () =>
      Array.from({ length: endYear - startYear + 1 }, (_, i) =>
        String(endYear - i)
      ),
    [endYear, startYear]
  );

  // Local UI state
  const [openM, setOpenM] = useState(false);
  const [openY, setOpenY] = useState(false);
  const [activeM, setActiveM] = useState(0);
  const [activeY, setActiveY] = useState(0);

  // Filtered suggestions
  const filteredMonths = useMemo(() => {
    const q = registrationDate.month.trim();
    if (!q) return monthList;
    return monthList.filter((m) => m.includes(q));
  }, [registrationDate.month, monthList]);

  const filteredYears = useMemo(() => {
    const q = registrationDate.year.trim();
    if (!q) return yearList;
    return yearList.filter((y) => y.includes(q));
  }, [registrationDate.year, yearList]);

  // Keep active indices in range
  useEffect(() => {
    if (activeM >= filteredMonths.length) setActiveM(0);
  }, [filteredMonths.length, activeM]);
  useEffect(() => {
    if (activeY >= filteredYears.length) setActiveY(0);
  }, [filteredYears.length, activeY]);

  // Close on outside click
  useEffect(() => {
    if (!openM && !openY) return;
    const onDown = (e: MouseEvent | TouchEvent) => {
      const t = e.target as Node;
      if (wrapRef.current && !wrapRef.current.contains(t)) {
        setOpenM(false);
        setOpenY(false);
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("touchstart", onDown, { passive: true });
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("touchstart", onDown);
    };
  }, [openM, openY]);

  // Helpers
  const padMonth = (val: string) => {
    const n = Number(val);
    if (!Number.isFinite(n) || n < 1 || n > 12) return "";
    return String(n).padStart(2, "0");
  };

  const selectMonth = useCallback(
    (m: string) => {
      actions.handleFieldChange("registrationMonth", m);
      setOpenM(false);
    },
    [actions]
  );

  const selectYear = useCallback(
    (y: string) => {
      actions.handleFieldChange("registrationYear", y);
      setOpenY(false);
    },
    [actions]
  );

  // Handlers: change, blur, keydown
  const onMonthChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, "").slice(0, 2);
    actions.handleFieldChange("registrationMonth", raw);
    setOpenM(true);
    setActiveM(0);
  };

  const onMonthBlur = () => {
    const padded = padMonth(registrationDate.month);
    if (padded !== registrationDate.month) {
      actions.handleFieldChange("registrationMonth", padded);
    }
  };

  const onMonthKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!filteredMonths.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpenM(true);
      setActiveM((i) => (i + 1) % filteredMonths.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setOpenM(true);
      setActiveM(
        (i) => (i - 1 + filteredMonths.length) % filteredMonths.length
      );
    } else if (e.key === "Enter") {
      e.preventDefault();
      const m = filteredMonths[activeM];
      if (m) selectMonth(m);
    } else if (e.key === "Escape") {
      setOpenM(false);
    }
  };

  const onYearChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, "").slice(0, 4);
    actions.handleFieldChange("registrationYear", raw);
    setOpenY(true);
    setActiveY(0);
  };

  const onYearKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!filteredYears.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpenY(true);
      setActiveY((i) => (i + 1) % filteredYears.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setOpenY(true);
      setActiveY((i) => (i - 1 + filteredYears.length) % filteredYears.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const y = filteredYears[activeY];
      if (y) selectYear(y);
    } else if (e.key === "Escape") {
      setOpenY(false);
    }
  };

  const clearDate = () => actions.setRegistrationDate("", "");

  // ---- Error / Done states from context ----
  const errMonth = state.errors.registrationMonth;
  const errYear = state.errors.registrationYear;
  const errGroup = state.errors.registrationDate;

  const showErrMonth = state.hasSubmitted && !!(errMonth || errGroup);
  const showErrYear = state.hasSubmitted && !!(errYear || errGroup);

  const isDone =
    state.hasSubmitted &&
    !!registrationDate.month &&
    !!registrationDate.year &&
    !errMonth &&
    !errYear &&
    !errGroup;

  const isOpenM = openM && filteredMonths.length > 0;
  const isOpenY = openY && filteredYears.length > 0;

  return (
    <motion.div
      className={styles.dateSplitGroup}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: animationDelay }}
    >
      <span className={styles.label}>Erstzulassung</span>

      {/* Fixed-height row holds both inputs & the clear button */}
      <div className={styles.inputWrapper} ref={wrapRef}>
        <div className={styles.inputRow}>
          {/* MONTH */}
          <div className={styles.fieldWrap}>
            <input
              inputMode="numeric"
              pattern="[0-9]*"
              type="text"
              placeholder="MM"
              value={registrationDate.month}
              onChange={onMonthChange}
              onFocus={() => {
                setOpenM(true);
                setOpenY(false);
              }}
              onBlur={onMonthBlur}
              onKeyDown={onMonthKey}
              className={`${styles.input} ${
                showErrMonth ? styles.inputError : ""
              }`}
              aria-label="Erstzulassung Monat"
              aria-expanded={isOpenM}
              aria-controls="month-suggestions"
              aria-autocomplete="list"
              aria-invalid={showErrMonth || undefined}
              aria-describedby={showErrMonth ? "regdate-error" : undefined}
              autoComplete="off"
            />
            {isOpenM && (
              <ul
                id="month-suggestions"
                role="listbox"
                className={styles.dropdown}
              >
                {filteredMonths.map((m, i) => (
                  <li
                    key={m}
                    role="option"
                    aria-selected={i === activeM}
                    className={`${styles.option} ${
                      i === activeM ? styles.optionActive : ""
                    }`}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => selectMonth(m)}
                  >
                    {m}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* YEAR */}
          <div className={styles.fieldWrap}>
            <input
              inputMode="numeric"
              pattern="[0-9]*"
              type="text"
              placeholder="JJJJ"
              value={registrationDate.year}
              onChange={onYearChange}
              onFocus={() => {
                setOpenY(true);
                setOpenM(false);
              }}
              onKeyDown={onYearKey}
              className={`${styles.input} ${
                showErrYear ? styles.inputError : ""
              }`}
              aria-label="Erstzulassung Jahr"
              aria-expanded={isOpenY}
              aria-controls="year-suggestions"
              aria-autocomplete="list"
              aria-invalid={showErrYear || undefined}
              aria-describedby={showErrYear ? "regdate-error" : undefined}
              autoComplete="off"
            />
            {isOpenY && (
              <ul
                id="year-suggestions"
                role="listbox"
                className={styles.dropdown}
              >
                {filteredYears.map((y, i) => (
                  <li
                    key={y}
                    role="option"
                    aria-selected={i === activeY}
                    className={`${styles.option} ${
                      i === activeY ? styles.optionActive : ""
                    }`}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => selectYear(y)}
                  >
                    {y}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {(registrationDate.month || registrationDate.year) && (
            <button
              type="button"
              className={styles.clearIcon}
              onMouseDown={(e) => e.preventDefault()}
              onClick={clearDate}
              aria-label="Erstzulassung zurücksetzen"
              title="Zurücksetzen"
            >
              {"\u274C\uFE0E"}
            </button>
          )}
        </div>

        {/* Messages below the fixed-height row */}
        {state.hasSubmitted && (errGroup || errMonth || errYear) ? (
          <p
            id="regdate-error"
            role="alert"
            className={styles.errorText}
            aria-live="polite"
          >
            {errGroup || errMonth || errYear}
          </p>
        ) : isDone ? (
          <p className={styles.doneText} aria-live="polite">
            ✓
          </p>
        ) : null}
      </div>
    </motion.div>
  );
}
