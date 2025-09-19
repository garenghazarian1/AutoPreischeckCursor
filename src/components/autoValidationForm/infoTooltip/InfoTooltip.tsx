// components/autoValidationForm/infoTooltip/InfoTooltip.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import styles from "./InfoTooltip.module.css";

interface InfoTooltipProps {
  headline?: string;
  subhead1?: string;
  subhead2?: string;
  tooltipMessage?: string;
}

export default function InfoTooltip({
  headline = "Du willst wissen, was dein Auto wirklich wert ist?",
  subhead1 = "Finde es in 10 Sekunden heraus! schnell, kostenlos",
  tooltipMessage = "Wir verwenden künstliche Intelligenz, um den besten Preis für dich zu ermitteln. Je mehr Informationen du eingibst, desto genauer ist die Schätzung.",
}: InfoTooltipProps) {
  const [showInfo, setShowInfo] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Close tooltip on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setShowInfo(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <motion.div
      className={styles.wrapper}
      ref={wrapperRef}
      initial={{ opacity: 0, x: -30 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.8, ease: "easeOut" }}
    >
      <motion.h2
        className={styles.headline}
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.2, duration: 0.9 }}
      >
        {headline}
      </motion.h2>

      <motion.p
        className={styles.subhead}
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.4, duration: 1 }}
      >
        {subhead1}
      </motion.p>

      <motion.div
        className={styles.subheadWithTip}
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.8, duration: 1.2 }}
      >
        <span>
          und <strong>ohne</strong> Anmeldung.
        </span>
        <span
          className={styles.infoIconCircle}
          onClick={() => setShowInfo((prev) => !prev)}
          aria-label="Mehr Info"
        >
          ❓
        </span>
        {showInfo && (
          <span className={styles.tooltipBox} role="tooltip">
            {tooltipMessage}
          </span>
        )}
      </motion.div>
    </motion.div>
  );
}
