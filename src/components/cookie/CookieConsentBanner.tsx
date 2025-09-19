"use client";

import { useEffect, useState } from "react";
import styles from "./CookieConsentBanner.module.css";
import Link from "next/link";

export default function CookieConsentBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem("cookie_consent");
    if (!consent) setVisible(true);
  }, []);

  const handleConsent = (accepted: boolean) => {
    localStorage.setItem("cookie_consent", accepted ? "accepted" : "rejected");
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      className={styles.banner}
      role="dialog"
      aria-live="polite"
      aria-label="Cookie Hinweis"
    >
      <p className={styles.text}>
        Wir verwenden Cookies, um Ihre Erfahrung zu verbessern. Weitere Infos
        finden Sie in unserer{" "}
        <Link href="/legal/privacy-policy" className={styles.link}>
          Datenschutzerklärung
        </Link>
        .
      </p>
      <div className={styles.buttons}>
        <button
          className={styles.accept}
          onClick={() => handleConsent(true)}
          autoFocus
        >
          Akzeptieren
        </button>
        <button className={styles.reject} onClick={() => handleConsent(false)}>
          Ablehnen
        </button>
      </div>
    </div>
  );
}
