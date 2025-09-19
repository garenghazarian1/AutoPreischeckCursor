// components/autoValidationForm/HsnForm/RegistrationDateInput.tsx
"use client";
import { motion } from "framer-motion";
import styles from "./RegistrationDateInput.module.css";
import { useHSNContext } from "@/components/autoValidationForm/HsnContext/HSNContext";

interface Props {
  animationDelay?: number;
  minYear?: number | null;
}

export default function RegistrationDateInput({
  animationDelay = 0.95,
  minYear,
}: Props) {
  const { state, actions } = useHSNContext();
  const { registrationDateParts } = state;
  const { handleFieldChange } = actions;

  const currentYear = new Date().getFullYear();
  const startYear = minYear || 1970;

  return (
    <motion.div
      className={styles.inputGroup}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: animationDelay }}
    >
      <label className={styles.inputLabel}>
        Erstzulassung <span className={styles.optionalText}>(optional)</span>
      </label>

      <div className={styles.dateSplitGroup}>
        <select
          value={registrationDateParts.day}
          onChange={(e) => handleFieldChange("registrationDay", e.target.value)}
          className={styles.dateInput}
        >
          <option value="">TT</option>
          {Array.from({ length: 31 }, (_, i) => (
            <option key={i + 1} value={(i + 1).toString().padStart(2, "0")}>
              {i + 1}
            </option>
          ))}
        </select>

        <select
          value={registrationDateParts.month}
          onChange={(e) =>
            handleFieldChange("registrationMonth", e.target.value)
          }
          className={styles.dateInput}
        >
          <option value="">MM</option>
          {Array.from({ length: 12 }, (_, i) => (
            <option key={i + 1} value={(i + 1).toString().padStart(2, "0")}>
              {i + 1}
            </option>
          ))}
        </select>

        <select
          value={registrationDateParts.year}
          onChange={(e) =>
            handleFieldChange("registrationYear", e.target.value)
          }
          className={styles.dateInput}
        >
          <option value="">JJJJ</option>
          {Array.from({ length: currentYear - startYear + 1 }, (_, i) => {
            const year = (startYear + i).toString();
            return (
              <option key={year} value={year}>
                {year}
              </option>
            );
          })}
        </select>
      </div>

      {(registrationDateParts.day ||
        registrationDateParts.month ||
        registrationDateParts.year) && (
        <span
          className={styles.clearIcon}
          onClick={() => {
            handleFieldChange("registrationDay", "");
            handleFieldChange("registrationMonth", "");
            handleFieldChange("registrationYear", "");
          }}
        >
          {"\u274C\uFE0E"}
        </span>
      )}
    </motion.div>
  );
}
