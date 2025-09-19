"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import styles from "./InstallPrompt.module.css";

type BIEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};

type NavigatorWithStandalone = Navigator & { standalone?: boolean };

const LS_KEY = "aps_install_dismissed_v1";

export default function InstallPrompt() {
  const [open, setOpen] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [canInstall, setCanInstall] = useState(false);
  const deferredRef = useRef<BIEvent | null>(null);

  const isStandalone = useMemo(() => {
    if (typeof window === "undefined") return false;
    // iOS Safari exposes navigator.standalone (non-standard)
    const nav = window.navigator as NavigatorWithStandalone;
    const iosStandalone = nav.standalone === true;
    const displayModeStandalone = window.matchMedia?.(
      "(display-mode: standalone)"
    ).matches;
    return iosStandalone || displayModeStandalone;
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Detect iOS Safari (no beforeinstallprompt there)
    const ua = window.navigator.userAgent || "";
    const iOS =
      /iPhone|iPad|iPod/i.test(ua) &&
      /Safari/i.test(ua) &&
      !/CriOS|FxiOS|EdgiOS/i.test(ua);
    setIsIos(iOS);

    // Don’t show if installed or previously dismissed
    const dismissed = localStorage.getItem(LS_KEY) === "1";
    if (isStandalone || dismissed) return;

    // Chrome/Android flow
    const onBIP = (e: Event) => {
      e.preventDefault();
      deferredRef.current = e as BIEvent;
      setCanInstall(true);
      setOpen(true);
    };
    window.addEventListener("beforeinstallprompt", onBIP);

    // Fallback (iOS or browsers that never fire BIP)
    const fallbackTimer = window.setTimeout(() => {
      if (!isStandalone && (iOS || !canInstall)) setOpen(true);
    }, 1200);

    const onInstalled = () => setOpen(false);
    window.addEventListener("appinstalled", onInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", onBIP);
      window.removeEventListener("appinstalled", onInstalled);
      window.clearTimeout(fallbackTimer);
    };
  }, [isStandalone, canInstall]);

  if (!open) return null;

  return (
    <div role="dialog" aria-modal="true" className={styles.container}>
      <div className={styles.row}>
        <div className={styles.icon}>
          <Image
            src="/web-app-manifest-192x192.png"
            alt=""
            width={36}
            height={36}
            priority={false}
          />
        </div>

        <div className={styles.texts}>
          <div className={styles.title}>App installieren?</div>
          <p className={styles.desc}>
            {isIos
              ? "Auf iPhone/iPad: Teilen → „Zum Home-Bildschirm“."
              : canInstall
              ? "Installiere AutoPreisScheck als App."
              : "Im Browser-Menü „App installieren“ wählen."}
          </p>
        </div>

        <button
          aria-label="Schließen"
          className={styles.closeBtn}
          onClick={() => {
            localStorage.setItem(LS_KEY, "1");
            setOpen(false);
          }}
        >
          ×
        </button>
      </div>

      <div className={styles.actions}>
        <button
          className={styles.btn}
          onClick={() => {
            localStorage.setItem(LS_KEY, "1");
            setOpen(false);
          }}
        >
          Später
        </button>

        {isIos ? (
          <button
            className={`${styles.btn} ${styles.primary}`}
            onClick={() =>
              alert(
                "iOS: In Safari unten auf das Teilen-Symbol tippen → „Zum Home-Bildschirm“."
              )
            }
          >
            Anleitung
          </button>
        ) : canInstall ? (
          <button
            className={`${styles.btn} ${styles.primary}`}
            onClick={async () => {
              const ev = deferredRef.current;
              if (!ev) return;
              await ev.prompt();
              const choice = await ev.userChoice;
              if (choice.outcome !== "accepted") {
                localStorage.setItem(LS_KEY, "1");
              }
              setOpen(false);
              deferredRef.current = null;
            }}
          >
            Installieren
          </button>
        ) : (
          <button
            className={`${styles.btn} ${styles.primary}`}
            onClick={() =>
              alert(
                "Android: Menü (⋮) öffnen und „App installieren“ bzw. „Zum Startbildschirm hinzufügen“ wählen."
              )
            }
          >
            Wie?
          </button>
        )}
      </div>
    </div>
  );
}
