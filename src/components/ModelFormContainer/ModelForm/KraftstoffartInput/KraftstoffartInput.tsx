"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import styles from "./KraftstoffartInput.module.css";
import { useModelContext } from "@/components/ModelFormContainer/ModelFormContext/ModelFormContext";
import type { FuelType } from "@/components/ModelFormContainer/ModelFormContext/logic/model.types";

const FUEL_OPTIONS: FuelType[] = [
  "Beliebig",
  "Benzin",
  "Diesel",
  "Elektro",
  "Ethanol (FFV, E85 etc.)",
  "Hybrid (Diesel/Elektro)",
  "Hybrid (Benzin/Elektro)",
  "Wasserstoff",
  "Autogas (LPG)",
  "Erdgas (CNG)",
  "Plug-in-Hybrid",
  "Andere",
];

const FIRST_VISIBLE = 4;

export default function KraftstoffartInput({
  animationDelay = 1.0,
}: {
  animationDelay?: number;
}) {
  const { state, actions } = useModelContext();
  const [showMore, setShowMore] = React.useState(false);

  const primaryOptions = FUEL_OPTIONS.slice(0, FIRST_VISIBLE);
  const extraOptions = FUEL_OPTIONS.slice(FIRST_VISIBLE);

  const setFuel = (val: FuelType) => actions.handleFieldChange("fuelType", val);
  const clearFuel = () => actions.handleFieldChange("fuelType", "");

  const renderChip = (opt: FuelType) => {
    const id =
      "fuel-" + opt.toLowerCase().replace(/[()]/g, "").replace(/\s+/g, "-");
    const checked = state.fuelType === opt;

    return (
      <label key={opt} htmlFor={id} className={styles.chip}>
        <input
          id={id}
          type="radio"
          name="fuelType"
          value={opt}
          checked={checked}
          onChange={() => setFuel(opt)}
        />
        <span className={styles.chipText}>{opt}</span>
      </label>
    );
  };

  const renderChipAnimated = (opt: FuelType) => {
    const id =
      "fuel-" + opt.toLowerCase().replace(/[()]/g, "").replace(/\s+/g, "-");
    const checked = state.fuelType === opt;

    return (
      <motion.label
        key={opt}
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
          name="fuelType"
          value={opt}
          checked={checked}
          onChange={() => setFuel(opt)}
        />
        <span className={styles.chipText}>{opt}</span>
      </motion.label>
    );
  };

  return (
    <motion.div
      className={styles.container}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: animationDelay }}
    >
      <div className={styles.fieldBlock}>
        <div className={styles.groupTitle}>Technische Daten</div>

        <label className={styles.label}>Kraftstoffart</label>

        {/* ONE chip list: first 4 always, the rest appended when expanded */}
        <div className={styles.chipsBox}>
          <div
            className={styles.chips}
            role="radiogroup"
            aria-label="Kraftstoffart"
          >
            {primaryOptions.map(renderChip)}

            <AnimatePresence initial={false}>
              {showMore && extraOptions.map(renderChipAnimated)}
            </AnimatePresence>
          </div>

          {state.fuelType && (
            <button
              type="button"
              className={styles.clearIcon}
              onClick={clearFuel}
              aria-label="Kraftstoffart zurücksetzen"
              title="Zurücksetzen"
            >
              {"\u274C\uFE0E"}
            </button>
          )}
        </div>

        {/* Toggle lives BELOW the single list */}
        {extraOptions.length > 0 && (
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
    </motion.div>
  );
}
