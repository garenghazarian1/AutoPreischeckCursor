// src/components/ModelFormContainer/ModelForm/EinparkhilfeInput/EinparkhilfeInput.tsx
"use client";

import { motion } from "framer-motion";
import styles from "./EinparkhilfeInput.module.css";
import { useModelContext } from "@/components/ModelFormContainer/ModelFormContext/ModelFormContext";
import type { ParkAssistOption } from "@/components/ModelFormContainer/ModelFormContext/logic/model.types";

interface Props {
  animationDelay?: number;
}

const PARK_OPTIONS: ParkAssistOption[] = [
  "360°-Kamera",
  "Ausparkassistent",
  "Hinten",
  "Kamera",
  "Selbstlenkende Systeme",
  "Vorne",
];

// dev logger
const logDev = (...args: unknown[]) => {
  if (process.env.NODE_ENV !== "production") {
    // eslint-disable-next-line no-console
    console.log("[Einparkhilfe]", ...args);
  }
};

// safe ID helper
const toId = (label: string) =>
  `parkassist-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

export default function EinparkhilfeInput({ animationDelay = 1.9 }: Props) {
  const { state, actions } = useModelContext();

  const toggle = (opt: ParkAssistOption) => {
    logDev("toggle:", opt);
    actions.toggleParkAssist(opt);
  };

  const clearAll = () => {
    logDev("clear all");
    actions.clearParkAssist();
  };

  return (
    <motion.section
      className={styles.container}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: animationDelay }}
      aria-label="Einparkhilfe"
    >
      <div className={styles.fieldBlock}>
        <span className={styles.label}>Einparkhilfe</span>

        <div className={styles.chipsBox}>
          <div
            className={styles.chips}
            role="group"
            aria-label="Einparkhilfe auswählen"
          >
            {PARK_OPTIONS.map((opt) => {
              const checked = state.parkAssist.includes(opt);
              const id = toId(opt);
              return (
                <label key={opt} className={styles.chipToggle} htmlFor={id}>
                  <input
                    id={id}
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggle(opt)}
                  />
                  <span className={styles.chipText}>{opt}</span>
                </label>
              );
            })}
          </div>

          {state.parkAssist.length > 0 && (
            <button
              type="button"
              className={styles.clearIcon}
              onClick={clearAll}
              aria-label="Einparkhilfe zurücksetzen"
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
