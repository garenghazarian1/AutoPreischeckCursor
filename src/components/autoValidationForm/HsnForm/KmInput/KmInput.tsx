"use client";
import { motion } from "framer-motion";
import styles from "./KmInput.module.css";
import { useKmDropdown } from "@/components/autoValidationForm/HsnContext/logic/useKmDropdown";
import { useHSNContext } from "@/components/autoValidationForm/HsnContext/HSNContext";

// format helper for display
function formatKmDE(digits: string) {
  if (!digits) return "";
  const n = Number(digits);
  return Number.isNaN(n) ? "" : n.toLocaleString("de-DE");
}

/**
 * Kilometer Input (with dropdown)
 * Uses context for value, error, and change handling.
 */
export default function KmInput({
  animationDelay = 0.9,
}: {
  animationDelay?: number;
}) {
  const { state, actions } = useHSNContext();
  const { showDropdown, handleBlur, handleFocus, wrapperRef, options } =
    useKmDropdown();

  return (
    <motion.div
      className={styles.inputGroup}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: animationDelay }}
    >
      <div
        className={`${styles.kmInputWrapper} ${
          showDropdown ? styles.kmOpen : ""
        }`}
        ref={wrapperRef}
      >
        <input
          type="text"
          inputMode="numeric"
          autoComplete="off"
          value={formatKmDE(state.kmHSN)}
          onChange={(e) =>
            actions.handleFieldChange(
              "kmHSN",
              e.target.value.replace(/\D/g, "") /* ← keep digits in state */
            )
          }
          onFocus={handleFocus}
          onBlur={handleBlur}
          className={`${styles.input} ${
            state.errors.km ? styles.inputError : "" /* unchanged */
          }`}
          placeholder="km-Stand (z. B. 150.000)" /* nicer example */
        />

        {state.kmHSN && (
          <span
            className={styles.clearIcon}
            onClick={() => actions.handleFieldChange("kmHSN", "")}
          >
            {"\u274C\uFE0E"}
          </span>
        )}
        <span className={styles.kmSuffix}>km</span>

        {showDropdown && (
          <ul className={styles.kmDropdown}>
            {options.map((opt) => (
              <li
                key={opt}
                className={styles.kmOption}
                onMouseDown={() => actions.handleFieldChange("kmHSN", opt)}
              >
                {Number(opt).toLocaleString("de-DE")} km
              </li>
            ))}
          </ul>
        )}
      </div>
    </motion.div>
  );
}
