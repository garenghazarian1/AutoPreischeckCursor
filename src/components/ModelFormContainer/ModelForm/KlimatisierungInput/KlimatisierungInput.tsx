// src/components/ModelFormContainer/ModelForm/KlimatisierungInput/KlimatisierungInput.tsx
"use client";

import * as React from "react";
import { motion } from "framer-motion";
import styles from "./KlimatisierungInput.module.css";
import { useModelContext } from "@/components/ModelFormContainer/ModelFormContext/ModelFormContext";

interface Props {
  animationDelay?: number;
}

const OPTIONS = [
  "", // Beliebig -> stored as ""
  "Keine Klimaanlage oder -automatik",
  "Klimaanlage oder -automatik",
  "Klimaautomatik",
  "2-Zonen-Klimaautomatik",
  "3-Zonen-Klimaautomatik",
  "4-Zonen-Klimaautomatik",
] as const;

type Option = (typeof OPTIONS)[number];

export default function KlimatisierungInput({ animationDelay = 1.85 }: Props) {
  const { state, actions } = useModelContext();

  const value = state.climateControl; // "" | ClimateControl

  const isChecked = (opt: Option) =>
    opt === "" ? value === "" : value === opt;

  const select = (opt: Option) => {
    actions.handleFieldChange(
      "climateControl",
      opt === "" ? "" : (opt as string)
    );
  };

  const clear = () => select("");

  const onKeyDownClear: React.KeyboardEventHandler<HTMLButtonElement> = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      clear();
    }
  };

  return (
    <motion.div
      className={styles.container}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: animationDelay }}
    >
      <div className={styles.fieldBlock}>
        {/* Badge-like label */}
        <span className={styles.label}>Klimatisierung</span>

        {/* Chip radios + x */}
        <div className={styles.chipsBox}>
          <div
            className={styles.chips}
            role="radiogroup"
            aria-label="Klimatisierung"
          >
            {OPTIONS.map((opt) => (
              <label
                key={opt || "Beliebig"}
                className={`${styles.chip} ${
                  isChecked(opt) ? styles.chipOn : ""
                }`}
              >
                <input
                  type="radio"
                  name="climateControl"
                  checked={isChecked(opt)}
                  onChange={() => select(opt)}
                  aria-label={opt || "Beliebig"}
                />
                <span className={styles.chipText}>{opt || "Beliebig"}</span>
              </label>
            ))}
          </div>

          {value !== "" && (
            <button
              type="button"
              className={styles.clearIcon}
              title="Auswahl löschen"
              aria-label="Klimatisierung Auswahl löschen"
              onClick={clear}
              onKeyDown={onKeyDownClear}
            >
              {"\u274C\uFE0E"}
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}
