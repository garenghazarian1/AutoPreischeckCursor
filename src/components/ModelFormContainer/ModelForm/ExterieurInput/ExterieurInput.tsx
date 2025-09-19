// src/components/ModelFormContainer/ModelForm/ExterieurInput/ExterieurInput.tsx
"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import styles from "./ExterieurInput.module.css";
import { useModelContext } from "@/components/ModelFormContainer/ModelFormContext/ModelFormContext";

interface Props {
  animationDelay?: number;
}

const COLORS = [
  { label: "Schwarz", hex: "#000000" },
  { label: "Beige", hex: "#F5F5DC" },
  { label: "Grau", hex: "#808080" },
  { label: "Braun", hex: "#8B4513" },
  { label: "Weiß", hex: "#FFFFFF" },
  { label: "Orange", hex: "#FFA500" },
  { label: "Blau", hex: "#1E90FF" },
  { label: "Gelb", hex: "#FFD700" },
  { label: "Rot", hex: "#DC143C" },
  { label: "Grün", hex: "#228B22" },
  { label: "Silber", hex: "#C0C0C0" },
  { label: "Gold", hex: "#D4AF37" },
  { label: "Violett", hex: "#800080" },
];

const FIRST_VISIBLE = 4; // first 4, then expand

const logDev = (...args: unknown[]) => {
  if (process.env.NODE_ENV !== "production")
    console.log("[Exterieur]", ...args);
};

export default function ExterieurInput({ animationDelay = 1.7 }: Props) {
  const { state, actions } = useModelContext();
  const [showMore, setShowMore] = React.useState(false);

  const primaryColors = COLORS.slice(0, FIRST_VISIBLE);
  const extraColors = COLORS.slice(FIRST_VISIBLE);

  const setColor = (label: string) => {
    actions.handleFieldChange("exteriorColor", label);
    logDev("color →", label);
  };
  const clearColor = () => {
    actions.handleFieldChange("exteriorColor", "");
    logDev("color cleared");
  };

  const setFinishMatt = (checked: boolean) => {
    actions.handleFieldChange("finishMatt", checked ? "true" : "false");
    logDev("finishMatt →", checked);
  };
  const setFinishMetallic = (checked: boolean) => {
    actions.handleFieldChange("finishMetallic", checked ? "true" : "false");
    logDev("finishMetallic →", checked);
  };
  const clearFinishes = () => {
    actions.handleFieldChange("finishMatt", "false");
    actions.handleFieldChange("finishMetallic", "false");
    logDev("finishes cleared");
  };

  const isMatt = state.finishMatt === "true";
  const isMetallic = state.finishMetallic === "true";
  const hasAnyFinish = isMatt || isMetallic;

  const renderChip = (label: string, hex: string) => {
    const id = `farbe-${label.toLowerCase()}`;
    const checked = state.exteriorColor === label;
    return (
      <label key={label} htmlFor={id} className={styles.chip}>
        <input
          id={id}
          type="radio"
          name="karosseriefarbe"
          value={label}
          checked={checked}
          onChange={() => setColor(label)}
        />
        <span
          className={styles.swatch}
          style={{ backgroundColor: hex }}
          aria-hidden="true"
        />
        <span className={styles.chipText}>{label}</span>
      </label>
    );
  };

  const renderChipAnimated = (label: string, hex: string) => {
    const id = `farbe-${label.toLowerCase()}`;
    const checked = state.exteriorColor === label;
    return (
      <motion.label
        key={label}
        htmlFor={id}
        className={styles.chip}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 6 }}
        transition={{ duration: 0.18 }}
      >
        <input
          id={id}
          type="radio"
          name="karosseriefarbe"
          value={label}
          checked={checked}
          onChange={() => setColor(label)}
        />
        <span
          className={styles.swatch}
          style={{ backgroundColor: hex }}
          aria-hidden="true"
        />
        <span className={styles.chipText}>{label}</span>
      </motion.label>
    );
  };

  return (
    <motion.section
      className={styles.container}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: animationDelay }}
      aria-label="Exterieur"
    >
      <h3 className={styles.groupTitle}>Exterieur</h3>

      {/* Karosseriefarbe */}
      <div className={styles.fieldBlock}>
        <span className={styles.label}>Karosseriefarbe</span>

        <div className={styles.chipsBox}>
          <div className={styles.chips}>
            {primaryColors.map(({ label, hex }) => renderChip(label, hex))}
            <AnimatePresence initial={false}>
              {showMore &&
                extraColors.map(({ label, hex }) =>
                  renderChipAnimated(label, hex)
                )}
            </AnimatePresence>
          </div>

          {state.exteriorColor && (
            <button
              type="button"
              className={styles.clearIcon}
              onClick={clearColor}
              aria-label="Karosseriefarbe zurücksetzen"
              title="Zurücksetzen"
            >
              {"\u274C\uFE0E"}
            </button>
          )}
        </div>

        {/* toggle stays below the ONE list */}
        {extraColors.length > 0 && (
          <div className={styles.moreToggleRow}>
            <button
              type="button"
              className={styles.moreBtn}
              aria-expanded={showMore}
              onClick={() => setShowMore((v) => !v)}
            >
              {showMore ? "Weniger anzeigen" : "Mehr anzeigen …"}
            </button>
          </div>
        )}
      </div>

      {/* Finish (Matt / Metallic) */}
      <div className={styles.fieldBlock}>
        <span className={styles.label}>Finish</span>

        <div className={styles.chipsBox}>
          <div className={styles.chips}>
            <label className={styles.chipToggle}>
              <input
                type="checkbox"
                checked={isMatt}
                onChange={(e) => setFinishMatt(e.target.checked)}
              />
              <span className={styles.chipText}>Matt</span>
            </label>

            <label className={styles.chipToggle}>
              <input
                type="checkbox"
                checked={isMetallic}
                onChange={(e) => setFinishMetallic(e.target.checked)}
              />
              <span className={styles.chipText}>Metallic</span>
            </label>
          </div>

          {hasAnyFinish && (
            <button
              type="button"
              className={styles.clearIcon}
              onClick={clearFinishes}
              aria-label="Finish zurücksetzen"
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
