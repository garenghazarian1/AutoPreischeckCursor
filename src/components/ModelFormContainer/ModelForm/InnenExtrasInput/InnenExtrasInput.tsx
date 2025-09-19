"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import styles from "./InnenExtrasInput.module.css";
import { useModelContext } from "@/components/ModelFormContainer/ModelFormContext/ModelFormContext";

interface Props {
  animationDelay?: number;
}

// full list (inner extras)
const OPTIONS = [
  "Alarmanlage",
  "Ambiente-Beleuchtung",
  "Android Auto",
  "Apple CarPlay",
  "Armlehne",
  "Beheizbares Lenkrad",
  "Behindertengerecht",
  "Bluetooth",
  "Bordcomputer",
  "CD-Spieler",
  "Elektr. Fensterheber",
  "Elektr. Seitenspiegel",
  "Elektr. Seitenspiegel anklappbar",
  "Elektr. Sitzeinstellung",
  "Elektr. Sitzeinstellung mit Memory-Funktion",
  "Elektr. Sitzeinstellung, hinten",
  "Freisprecheinrichtung",
  "Gepäckraumabtrennung",
  "Head-Up Display",
  "Induktionsladen für Smartphones",
  "Innenspiegel autom. abblendend",
  "Isofix",
  "Isofix Beifahrersitz",
  "Lederlenkrad",
  "Lordosenstütze",
  "Massagesitze",
  "Müdigkeitswarner",
  "Multifunktionslenkrad",
  "Musikstreaming integriert",
  "Navigationssystem",
  "Notrufsystem",
  "Radio DAB",
  "Raucherpaket",
  "Rechtslenker anzeigen",
  "Schaltwippen",
  "Sitzbelüftung",
  "Sitzheizung",
  "Sitzheizung hinten",
  "Skisack",
  "Soundsystem",
  "Sportsitze",
  "Sprachsteuerung",
  "Standheizung",
  "Touchscreen",
  "Tuner / Radio",
  "TV",
  "Umklappbarer Beifahrersitz",
  "USB",
  "Virtuelle Seitenspiegel",
  "Volldigitales Kombiinstrument",
  "Winterpaket",
  "WLAN / Wifi Hotspot",
] as const;

type Option = (typeof OPTIONS)[number];

const FIRST_VISIBLE = 4;

export default function InnenExtrasInput({ animationDelay = 2.22 }: Props) {
  const { state, actions } = useModelContext();
  const [showMore, setShowMore] = React.useState(false);

  // temp shims until wired in types/reducer/context
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  const selected: string[] = state?.interiorExtras ?? [];

  const primary = OPTIONS.slice(0, FIRST_VISIBLE);
  const extra = OPTIONS.slice(FIRST_VISIBLE);

  const toggle = (opt: Option) => {
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    actions?.toggleInteriorExtra?.(opt);
  };

  const clearAll = () => {
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    actions?.clearInteriorExtras?.();
  };

  const renderChip = (opt: Option) => {
    const id = "innenextra-" + opt.toLowerCase().replace(/\s|\(|\)|\/|!/g, "-");
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    const checked = selected.includes(opt);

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
  };

  const renderChipAnimated = (opt: Option) => {
    const id = "innenextra-" + opt.toLowerCase().replace(/\s|\(|\)|\/|!/g, "-");
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    const checked = selected.includes(opt);

    return (
      <motion.label
        key={opt}
        className={styles.chipToggle}
        htmlFor={id}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 6 }}
        transition={{ duration: 0.18 }}
      >
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={() => toggle(opt)}
        />
        <span className={styles.chipText}>{opt}</span>
      </motion.label>
    );
  };

  return (
    <motion.section
      className={styles.container}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: animationDelay }}
      aria-label="Innen-Extras"
    >
      <div className={styles.fieldBlock}>
        <span className={styles.label}>Innen-Extras</span>

        <div className={styles.chipsBox}>
          <div className={styles.chips} role="group" aria-label="Innen-Extras">
            {primary.map(renderChip)}
            <AnimatePresence initial={false}>
              {showMore && extra.map(renderChipAnimated)}
            </AnimatePresence>
          </div>

          {/* clear (x) when any selected */}
          {/* eslint-disable-next-line @typescript-eslint/ban-ts-comment */}
          {selected.length > 0 && (
            <button
              type="button"
              className={styles.clearIcon}
              onClick={clearAll}
              aria-label="Innen-Extras zurücksetzen"
              title="Zurücksetzen"
            >
              {"\u274C\uFE0E"}
            </button>
          )}
        </div>

        {/* “Mehr anzeigen …” toggle for the rest */}
        {extra.length > 0 && (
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
    </motion.section>
  );
}
