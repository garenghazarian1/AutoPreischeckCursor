// src/components/ModelFormContainer/ModelForm/AnhaengerkupplungInput/AnhaengerkupplungInput.tsx
"use client";

import { motion } from "framer-motion";
import styles from "./AnhaengerkupplungInput.module.css";
import { useModelContext } from "@/components/ModelFormContainer/ModelFormContext/ModelFormContext";
import type { TowHitch } from "@/components/ModelFormContainer/ModelFormContext/logic/model.types";

interface Props {
  animationDelay?: number;
}

const OPTIONS: TowHitch[] = [
  "Beliebig",
  "Fest, abnehmbar oder schwenkbar",
  "Abnehmbar oder schwenkbar",
  "Schwenkbar",
];

const logDev = (...args: unknown[]) => {
  if (process.env.NODE_ENV !== "production") {
    // eslint-disable-next-line no-console
    console.log("[TowHitch]", ...args);
  }
};

export default function AnhaengerkupplungInput({
  animationDelay = 1.8,
}: Props) {
  const { state, actions } = useModelContext();

  const setValue = (v: TowHitch) => {
    logDev("select:", v);
    actions.handleFieldChange("towHitch", v);
  };
  const clear = () => {
    logDev("clear");
    actions.handleFieldChange("towHitch", "");
  };

  return (
    <motion.section
      className={styles.container}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: animationDelay }}
      aria-label="Anhängerkupplung"
    >
      <div className={styles.fieldBlock}>
        <span className={styles.label}>Anhängerkupplung</span>

        <div
          className={styles.segmented}
          role="radiogroup"
          aria-label="Anhängerkupplung"
        >
          {OPTIONS.map((label) => {
            const id = `ak-${label.toLowerCase().replace(/\s+/g, "-")}`;
            const checked = state.towHitch === label;
            return (
              <label key={label} htmlFor={id} className={styles.segment}>
                <input
                  id={id}
                  type="radio"
                  name="anhangerkupplung"
                  value={label}
                  className={styles.input}
                  checked={checked}
                  onChange={() => setValue(label)}
                />
                <span className={styles.text}>{label}</span>
                <span className={styles.bg} aria-hidden="true" />
              </label>
            );
          })}

          {state.towHitch && (
            <button
              type="button"
              className={styles.clearIcon}
              onClick={clear}
              aria-label="Anhängerkupplung zurücksetzen"
              title="Zurücksetzen"
            >
              {"\u274C\uFE0E"}
            </button>
          )}
        </div>
      </div>
    </motion.section>
  );
}
