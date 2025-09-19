// components/autoValidationForm/HsnForm/ModelYearInput.tsx
"use client";
import { motion } from "framer-motion";
import styles from "./ModelYearInput.module.css";
import { useHSNContext } from "@/components/autoValidationForm/HsnContext/HSNContext";

interface Props {
  animationDelay?: number;
  minYear?: number | null;
}

export default function ModelYearInput({
  animationDelay = 1.0,
  minYear,
}: Props) {
  const { state, actions } = useHSNContext();
  const { modelYear, errors } = state;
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
      <label className={styles.inputLabel}>Baujahr</label>
      <select
        value={modelYear}
        onChange={(e) => handleFieldChange("modelYear", e.target.value)}
        className={`${styles.yearSelect} ${
          errors.modelYear ? styles.inputError : ""
        }`}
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
      {modelYear && (
        <span
          className={styles.clearIcon}
          onClick={() => handleFieldChange("modelYear", "")}
        >
          {"\u274C\uFE0E"}
        </span>
      )}
    </motion.div>
  );
}
