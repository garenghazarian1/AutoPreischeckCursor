"use client";

import { motion } from "framer-motion";
import styles from "./KmInput.module.css";
import { useModelContext } from "@/components/ModelFormContainer/ModelFormContext/ModelFormContext";
import { useKmDropdown } from "@/components/ModelFormContainer/ModelFormContext/logic/useKmDropdown";

// "150000" -> "150.000"; always return a string
function formatKmDE(digits: string): string {
  if (!digits) return "";
  const n = Number(digits);
  return Number.isNaN(n) ? "" : n.toLocaleString("de-DE");
}

export default function KmInput({
  animationDelay = 0.9,
}: {
  animationDelay?: number;
}) {
  const { state, actions } = useModelContext();
  const { showDropdown, handleBlur, handleFocus, wrapperRef, options } =
    useKmDropdown();

  const hasError = !!state.errors.km && state.hasSubmitted;
  const isDone = state.hasSubmitted && !!state.km && !state.errors.km;

  return (
    <motion.div
      className={styles.inputGroup}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: animationDelay }}
    >
      <div className={styles.inputWrapper} ref={wrapperRef}>
        <div className={styles.inputRow}>
          <input
            id="km-input"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            maxLength={7}
            value={formatKmDE(state.km)}
            onChange={
              (e) =>
                actions.handleFieldChange(
                  "km",
                  e.target.value.replace(/\D/g, "")
                ) /* store digits */
            }
            onFocus={handleFocus}
            onBlur={handleBlur}
            className={`${styles.input} ${hasError ? styles.inputError : ""}`}
            placeholder="km-Stand (z. B. 150.000)"
            aria-invalid={hasError || undefined}
            aria-describedby={hasError ? "km-error" : undefined}
          />

          {state.km && (
            <button
              type="button"
              className={styles.clearIcon}
              onMouseDown={(e) => e.preventDefault()} /* keeps focus */
              onClick={() => actions.setKm("")}
              aria-label="km löschen"
              title="Zurücksetzen"
            >
              {"\u274C\uFE0E"}
            </button>
          )}

          <span className={styles.kmSuffix}>km</span>

          {showDropdown && (
            <ul className={styles.kmDropdown}>
              {options.map((opt) => (
                <li
                  key={opt}
                  className={styles.kmOption}
                  onMouseDown={() => actions.setKm(opt)}
                >
                  {Number(opt).toLocaleString("de-DE")} km
                </li>
              ))}
            </ul>
          )}
        </div>

        {hasError ? (
          <p
            id="km-error"
            role="alert"
            className={styles.errorText}
            aria-live="polite"
          >
            {state.errors.km}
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
