"use client";

import { useMemo, useState } from "react";
import styles from "./FooterInstallButton.module.css";

/** iOS-style "share" glyph (inherits currentColor) */
function IOSShareIcon() {
  return (
    <svg
      className={styles.glyph}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      fill="currentColor"
    >
      <path d="M12 3a1 1 0 0 1 1 1v7.59l2.3-2.3a1 1 0 1 1 1.4 1.42l-4 4a1 1 0 0 1-1.4 0l-4-4A1 1 0 1 1 8.7 9.3L11 11.6V4a1 1 0 0 1 1-1Z" />
      <path d="M5 10a1 1 0 0 1 2 0v7h10v-7a1 1 0 1 1 2 0v7a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3v-7Z" />
    </svg>
  );
}

export default function FooterInstallButtonIOS({
  showEverywhere = false,
}: {
  showEverywhere?: boolean;
}) {
  const [showHint, setShowHint] = useState(false);

  const isiOSSafari = useMemo(() => {
    if (typeof navigator === "undefined") return false;
    const ua = navigator.userAgent || "";
    const iOS = /iPhone|iPad|iPod/i.test(ua);
    const safari = /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS/i.test(ua);
    return iOS && safari;
  }, []);

  const installed = useMemo(() => {
    if (typeof window === "undefined") return false;
    const nav = window.navigator as Navigator & { standalone?: boolean };
    const standalone = nav.standalone === true;
    const displayModeStandalone =
      window.matchMedia?.("(display-mode: standalone)")?.matches ?? false;
    return standalone || displayModeStandalone;
  }, []);

  if (installed) return null;
  if (!isiOSSafari && !showEverywhere) return null;

  return (
    <>
      <button
        type="button"
        className={styles.installBtn}
        onClick={() => setShowHint((v) => !v)}
        aria-label="Zum Home-Bildschirm hinzufügen (iOS)"
        title="Zum Home-Bildschirm"
      >
        <IOSShareIcon />
        Auf iPhone installieren
      </button>

      {showHint && (
        <div
          role="dialog"
          aria-modal="true"
          className={styles.iosHint}
          onClick={() => setShowHint(false)}
        >
          {/* tap anywhere to dismiss */}
          <div
            className={styles.iosHintCard}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.iosHintTitle}>
              So geht&rsquo;s auf dem iPhone
            </div>
            <ol className={styles.iosHintList}>
              <li>Teilen-Symbol tippen</li>
              <li> „Zum Home-Bildschirm“ wählen</li>
              <li>„Hinzufüngen“ antippen</li>
            </ol>
            <div className={styles.iosHintNote}>
              iPad: Teilen-Symbol oft oben rechts in der Adressleiste.
            </div>
            <button
              type="button"
              className={styles.iosHintClose}
              onClick={() => setShowHint(false)}
            >
              Fertig
            </button>
          </div>
        </div>
      )}
    </>
  );
}
