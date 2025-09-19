// src/components/ModelFormContainer/ModelForm/WeitereAusstattungInput/WeitereAusstattungInput.tsx
"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import styles from "./WeitereAusstattungInput.module.css";
import { useModelContext } from "@/components/ModelFormContainer/ModelFormContext/ModelFormContext";
import type { ExtraOption } from "@/components/ModelFormContainer/ModelFormContext/logic/model.types";

interface Props {
  animationDelay?: number;
}

const OPTIONS: ExtraOption[] = [
  "Abgedunkelte Scheiben",
  "ABS",
  "Abstandswarner",
  "Adaptives Fahrwerk",
  "Adaptives Kurvenlicht",
  "Allradantrieb",
  "Allwetterreifen",
  "Beheizbare Frontscheibe",
  "Berganfahrassistent",
  "Bi-Xenon Scheinwerfer",
  "Blendfreies Fernlicht",
  "Dachreling",
  "Elektr. Heckklappe",
  "Elektr. Wegfahrsperre",
  "ESP",
  "Faltdach",
  "Fernlichtassistent",
  "Geschwindigkeitsbegrenzungsanlage",
  "Kurvenlicht",
  "Laserlicht",
  "LED-Scheinwerfer",
  "LED-Tagfahrlicht",
  "Leichtmetallfelgen",
  "Lichtsensor",
  "Luftfederung",
  "Nachtsichtassistent",
  "Nebelscheinwerfer",
  "Notbremsassistent",
  "Notrad",
  "Pannenkit",
  "Panoramadach",
  "Regensensor",
  "Reifendruckkontrolle",
  "Reserverad",
  "Scheinwerferreinigung",
  "Schiebedach",
  "Schlüssellose Zentralverriegelung (Keyless)",
  "Servolenkung",
  "Sommerreifen",
  "Sportfahrwerk",
  "Sportpaket",
  "Spurhalteassistent",
  "Stahlfelgen",
  "Start/Stopp-Automatik",
  "Tagfahrlicht",
  "Totwinkelassistent",
  "Traktionskontrolle",
  "Verkehrszeichenerkennung",
  "Winterreifen",
  "Xenonscheinwerfer",
  "Zentralverriegelung",
];

const FIRST_VISIBLE = 4; // show first 4, append the rest on toggle

export default function WeitereAusstattungInput({
  animationDelay = 2.1,
}: Props) {
  const { state, actions } = useModelContext();
  const [showMore, setShowMore] = React.useState(false);

  const primary = OPTIONS.slice(0, FIRST_VISIBLE);
  const extra = OPTIONS.slice(FIRST_VISIBLE);

  const toggle = (opt: ExtraOption) => actions.toggleExtras(opt);
  const clearAll = () => actions.clearExtras();

  const renderChip = (opt: ExtraOption) => {
    const id = `extra-${opt.toLowerCase().replace(/\s|\(|\)|\//g, "-")}`;
    const checked = state.extras.includes(opt);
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

  const renderChipAnimated = (opt: ExtraOption) => {
    const id = `extra-${opt.toLowerCase().replace(/\s|\(|\)|\//g, "-")}`;
    const checked = state.extras.includes(opt);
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
      aria-label="Weitere Ausstattung"
    >
      <div className={styles.fieldBlock}>
        <span className={styles.label}>Weitere Ausstattung</span>

        <div className={styles.chipsBox}>
          {/* ONE list: first 4 always, rest appended on expand */}
          <div
            className={styles.chips}
            role="group"
            aria-label="Weitere Ausstattung"
          >
            {primary.map(renderChip)}
            <AnimatePresence initial={false}>
              {showMore && extra.map(renderChipAnimated)}
            </AnimatePresence>
          </div>

          {state.extras.length > 0 && (
            <button
              type="button"
              className={styles.clearIcon}
              onClick={clearAll}
              aria-label="Weitere Ausstattung zurücksetzen"
              title="Zurücksetzen"
            >
              {"\u274C\uFE0E"}
            </button>
          )}
        </div>

        {/* toggle button stays below the list */}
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
