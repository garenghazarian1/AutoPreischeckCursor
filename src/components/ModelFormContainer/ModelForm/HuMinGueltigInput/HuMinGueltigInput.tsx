"use client";

import React from "react";
import { motion } from "framer-motion";
import styles from "./HuMinGueltigInput.module.css";
import { useModelContext } from "@/components/ModelFormContainer/ModelFormContext/ModelFormContext";

interface Props {
  animationDelay?: number;
}

const OPTIONS = [
  "Beliebig",
  "Neu",
  "3 Monate",
  "6 Monate",
  "9 Monate",
  "12 Monate",
  "18 Monate",
] as const;

export default function HuMinGueltigInput({ animationDelay = 2.26 }: Props) {
  const { state, actions } = useModelContext();

  // NOTE: will be wired in types/reducer after this step.
  // We intentionally use ts-expect-error so this file compiles once you add the field.
  const selected: string = state.huValidMin ?? "";

  const onChange = (val: string) => {
    actions.handleFieldChange("huValidMin", val);
  };

  const clear = () => {
    actions.handleFieldChange("huValidMin", "");
  };

  return (
    <motion.section
      className={styles.container}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: animationDelay }}
      aria-label="HU mind. gültig"
    >
      <div className={styles.fieldBlock}>
        <span className={styles.label}>HU mind. gültig</span>

        <div className={styles.chipsBox}>
          <div
            className={styles.chips}
            role="radiogroup"
            aria-label="HU mind. gültig"
          >
            {OPTIONS.map((opt) => {
              const id = `huvalid-${opt.toLowerCase().replace(/\s|\./g, "-")}`;
              const checked = selected ? selected === opt : opt === "Beliebig";
              return (
                <label key={opt} className={styles.chipToggle} htmlFor={id}>
                  <input
                    id={id}
                    type="radio"
                    name="huValidMin"
                    value={opt}
                    checked={checked}
                    onChange={() => onChange(opt)}
                  />
                  <span className={styles.chipText}>{opt}</span>
                </label>
              );
            })}
          </div>

          {selected && selected !== "Beliebig" && (
            <button
              type="button"
              className={styles.clearIcon}
              onClick={clear}
              aria-label="HU mind. gültig zurücksetzen"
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
