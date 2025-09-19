"use client";
import { motion } from "framer-motion";
import styles from "./TermsOfUseClient.module.css";
import Link from "next/link";

export default function TermsOfUseClient() {
  return (
    <motion.main
      className={styles.container}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <h1 className={styles.title}>Nutzungsbedingungen</h1>

      <section>
        <h2 className={styles.sub}>1. Geltungsbereich</h2>
        <p>
          Diese Nutzungsbedingungen gelten für die Nutzung der Webseite{" "}
          <strong>autopreisscheck.de</strong>. Durch den Zugriff und die Nutzung
          der Seite erklären Sie sich mit diesen Bedingungen einverstanden.
        </p>
      </section>

      <section>
        <h2 className={styles.sub}>2. Leistungen</h2>
        <p>
          autopreisscheck.de bietet eine geschätzte Preisbewertung von
          Fahrzeugen basierend auf öffentlich zugänglichen Daten und
          KI-gestützter Analyse. Es handelt sich ausdrücklich nicht um ein
          verbindliches Gutachten.
        </p>
      </section>

      <section>
        <h2 className={styles.sub}>3. Haftungsausschluss</h2>
        <p>
          Die Preisberechnungen stellen keine Garantie dar. Es besteht keine
          Haftung für die Richtigkeit, Vollständigkeit oder Aktualität der
          bereitgestellten Informationen.
        </p>
      </section>

      <section>
        <h2 className={styles.sub}>4. Pflichten der Nutzer</h2>
        <p>
          Sie verpflichten sich, keine falschen oder rechtswidrigen Angaben zu
          machen und die Website nicht zu missbrauchen.
        </p>
      </section>

      <section>
        <h2 className={styles.sub}>5. Urheberrecht</h2>
        <p>
          Inhalte, Texte und Designs auf autopreisscheck.de unterliegen dem
          Urheberrecht. Die Weiterverwendung ohne schriftliche Genehmigung ist
          nicht gestattet.
        </p>
      </section>

      <section>
        <h2 className={styles.sub}>6. Änderungen</h2>
        <p>
          Wir behalten uns vor, diese Nutzungsbedingungen jederzeit zu ändern.
          Gültig ist die jeweils aktuelle Fassung.
        </p>
      </section>

      <section>
        <h2 className={styles.sub}>7. Rechtswahl</h2>
        <p>
          Es gilt das Recht der Bundesrepublik Deutschland. Gerichtsstand ist
          Bremen.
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
