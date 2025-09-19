// src/components/ModelFormContainer/ModelForm/ArtZustandInput/ArtZustandInput.tsx
"use client";

import { motion } from "framer-motion";
import styles from "./ArtZustandInput.module.css";
import { useModelContext } from "@/components/ModelFormContainer/ModelFormContext/ModelFormContext";
import type { Condition } from "@/components/ModelFormContainer/ModelFormContext/logic/model.types";

interface Props {
  animationDelay?: number;
  name?: string;
}

const OPTIONS: Condition[] = ["Beliebig", "Neu", "Gebraucht"];

export default function ArtZustandInput({
  animationDelay = 1.3,
  name = "artZustand",
}: Props) {
  const { state, actions } = useModelContext();

  const setValue = (val: Condition) =>
    actions.handleFieldChange("condition", val);
  const clear = () => actions.handleFieldChange("condition", "");

  return (
    <motion.div
      className={styles.container}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: animationDelay }}
    >
      <label className={styles.groupLabel}>Art und Zustand</label>

      <div
        className={styles.segmented}
        role="radiogroup"
        aria-label="Art und Zustand"
      >
        {OPTIONS.map((label) => {
          const id = `${name}-${label.toLowerCase()}`;
          const checked = state.condition === label;
          return (
            <label key={label} htmlFor={id} className={styles.segment}>
              <input
                id={id}
                type="radio"
                name={name}
                value={label}
                className={styles.input}
                checked={checked}
                onChange={() => setValue(label)}
                aria-checked={checked}
              />
              <span className={styles.text}>{label}</span>
              <span className={styles.bg} aria-hidden="true" />
            </label>
          );
        })}

        {state.condition && (
          <button
            type="button"
            className={styles.clearIcon}
            onClick={clear}
            aria-label="Art und Zustand zurücksetzen"
          >
            {"\u274C\uFE0E"}
          </button>
        )}
      </div>
    </motion.div>
  );
}
