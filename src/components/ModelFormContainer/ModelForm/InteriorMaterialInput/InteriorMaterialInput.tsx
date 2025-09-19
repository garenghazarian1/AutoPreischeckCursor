"use client";

import * as React from "react";
import { motion } from "framer-motion";
import styles from "./InteriorMaterialInput.module.css";
import { useModelContext } from "@/components/ModelFormContainer/ModelFormContext/ModelFormContext";

interface Props {
  animationDelay?: number;
}

const OPTIONS = [
  "Alcantara",
  "Kunstleder",
  "Stoff",
  "Teilleder",
  "Velours",
  "Vollleder",
  "Andere",
] as const;

type Option = (typeof OPTIONS)[number];

export default function InteriorMaterialInput({
  animationDelay = 1.75,
}: Props) {
  const { state, actions } = useModelContext();

  // These will compile once we add `interiorMaterials` + actions in types/reducer/context.
  const selected: Option[] = state?.interiorMaterials ?? [];

  const isChecked = (opt: Option) => selected.includes(opt);

  const toggle = (opt: Option) => {
    actions?.toggleInteriorMaterial?.(opt);
  };

  const clearAll = () => {
    actions?.clearInteriorMaterials?.();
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
        <span className={styles.label}>Innenausstattung (Material)</span>

        {/* Chips + x*/}
        <div className={styles.chipsBox}>
          <div
            className={styles.chips}
            role="group"
            aria-label="Innenausstattung (Material)"
          >
            {OPTIONS.map((opt) => (
              <label
                key={opt}
                className={`${styles.chipToggle} ${
                  isChecked(opt) ? styles.chipOn : ""
                }`}
              >
                <input
                  type="checkbox"
                  checked={isChecked(opt)}
                  onChange={() => toggle(opt)}
                  aria-label={opt}
                />
                <span className={styles.chipText}>{opt}</span>
              </label>
            ))}
          </div>

          {selected.length > 0 && (
            <button
              type="button"
              className={styles.clearIcon}
              title="Alle löschen"
              aria-label="Alle Innenausstattungen löschen"
              onClick={clearAll}
            >
              {"\u274C\uFE0E"}
            </button>
          )}
        </div>

        {/* keep row for parity with other components if you later add expand/collapse */}
        <div className={styles.moreToggleRow} hidden>
          <button type="button" className={styles.moreBtn}>
            Mehr anzeigen
          </button>
        </div>
      </div>
    </motion.div>
  );
}
