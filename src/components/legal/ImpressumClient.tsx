"use client";
import { motion } from "framer-motion";
import styles from "./ImpressumClient.module.css";
import Link from "next/link";

export default function ImpressumClient() {
  return (
    <motion.main
      className={styles.container}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <h1 className={styles.title}>Impressum</h1>

      <section>
        <h2 className={styles.sub}>Angaben gemäß § 5 TMG</h2>
        <address className={styles.address}>
          Xhevat Shala
          <br />
          Küferstraße 42
          <br />
          28779 Bremen
          <br />
          Deutschland0
        </address>
      </section>

      <section>
        <h2 className={styles.sub}>Kontakt</h2>
        <p>
          Telefon:{" "}
          <Link href="tel:+491622009112" className={styles.link}>
            01622009112
          </Link>
          <br />
          E-Mail:{" "}
          <Link href="mailto:Autopreisscheck@gmail.com" className={styles.link}>
            Autopreisscheck@gmail.com
          </Link>
        </p>
      </section>

      <section>
        <h2 className={styles.sub}>
          Verantwortlich für den Inhalt nach § 55 Abs. 2 RStV
        </h2>
        <address className={styles.address}>
          Xhevat Shala
          <br />
          Küferstraße 42
          <br />
          28779 Bremen
        </address>
      </section>

      <section>
        <h2 className={styles.sub}>Umsatzsteuer-ID</h2>
        <p>Nicht vorhanden (Kleinunternehmer nach §19 UStG)</p>
      </section>

      <section>
        <h2 className={styles.sub}>Quelle</h2>
        <p>
          Rechtstext von{" "}
          <Link
            href="https://www.eRecht24.de"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.link}
          >
            eRecht24.de
          </Link>
        </p>
      </section>

      <div className={styles.backButtonWrapper}>
        <Link href="/" className={styles.backButton}>
          ⬅ Zurück zur Startseite
        </Link>
      </div>
    </motion.main>
  );
}
