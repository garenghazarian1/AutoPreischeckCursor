// src/components/ModelFormContainer/ModelForm/TempomatInput/TempomatInput.tsx
"use client";

import { motion } from "framer-motion";
import styles from "./TempomatInput.module.css";
import { useModelContext } from "@/components/ModelFormContainer/ModelFormContext/ModelFormContext";
import type { TempomatOption } from "@/components/ModelFormContainer/ModelFormContext/logic/model.types";

interface Props {
  animationDelay?: number;
}

const OPTIONS: TempomatOption[] = ["Beliebig", "Tempomat", "Abstandstempomat"];

export default function TempomatInput({ animationDelay = 2.0 }: Props) {
  const { state, actions } = useModelContext();

  // Map "Beliebig" -> "" in state (consistent with other inputs)
  const setValue = (v: TempomatOption) =>
    actions.handleFieldChange("tempomat", v === "Beliebig" ? "" : v);
  const clear = () => actions.handleFieldChange("tempomat", "");

  const isChecked = (label: TempomatOption) =>
    label === "Beliebig" ? state.tempomat === "" : state.tempomat === label;

  return (
    <motion.section
      className={styles.container}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: animationDelay }}
      aria-label="Tempomat"
    >
      <div className={styles.fieldBlock}>
        <span className={styles.label}>Tempomat</span>

        <div
          className={styles.segmented}
          role="radiogroup"
          aria-label="Tempomat"
        >
          {OPTIONS.map((label) => {
            const id = `tempomat-${label.toLowerCase()}`;
            const checked = isChecked(label);
            return (
              <label key={label} htmlFor={id} className={styles.segment}>
                <input
                  id={id}
                  type="radio"
                  name="tempomat"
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

          {state.tempomat !== "" && (
            <button
              type="button"
              className={styles.clearIcon}
              onClick={clear}
              aria-label="Tempomat zurücksetzen"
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
