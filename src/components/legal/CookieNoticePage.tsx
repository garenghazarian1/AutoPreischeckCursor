"use client";
import { motion } from "framer-motion";
import styles from "./CookieNoticePage.module.css";

export default function CookieNoticePage() {
  return (
    <motion.main
      className={styles.container}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <h1 className={styles.title}>Cookie-Hinweis</h1>

      <section className={styles.section}>
        <h2 className={styles.sub}>1. Technisch notwendige Cookies</h2>
        <p className={styles.par}>
          Unsere Website verwendet ausschließlich technisch notwendige Cookies,
          die für den Betrieb erforderlich sind (z. B. zur Speicherung Ihrer
          Cookie-Einwilligung).
        </p>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sub}>2. Keine Tracking-Cookies</h2>
        <p className={styles.par}>
          Es werden keine Analyse-, Marketing- oder Tracking-Cookies gesetzt.
          Ihre Zustimmung ist nur für funktionale Cookies notwendig.
        </p>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sub}>3. Verwaltung</h2>
        <p className={styles.par}>
          Sie können Cookies jederzeit über Ihre Browsereinstellungen löschen
          oder blockieren. Dies kann die Funktionalität der Website
          einschränken.
        </p>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sub}>4. Letzte Änderung</h2>
        <p className={styles.par}>Letzte Aktualisierung: Juli 2025.</p>
      </section>
    </motion.main>
  );
}
