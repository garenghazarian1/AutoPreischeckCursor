"use client";
import { motion } from "framer-motion";
import styles from "./DatenschutzClient.module.css";
import Link from "next/link";

export default function DatenschutzClient() {
  return (
    <motion.main
      className={styles.container}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <h1 className={styles.title}>Datenschutzerklärung</h1>

      <section>
        <h2 className={styles.sub}>1. Allgemeine Hinweise</h2>
        <p>
          Der Schutz Ihrer persönlichen Daten ist uns ein besonderes Anliegen.
          Wir behandeln Ihre personenbezogenen Daten vertraulich und
          entsprechend der gesetzlichen Datenschutzvorschriften sowie dieser
          Datenschutzerklärung.
        </p>
      </section>

      <section>
        <h2 className={styles.sub}>2. Verantwortlicher</h2>
        <address className={styles.address}>
          Xhevat Shala
          <br />
          Küferstraße 42
          <br />
          28779 Bremen
          <br />
          E-Mail:{" "}
          <Link href="mailto:autopreisscheck@gmail.com" className={styles.link}>
            autopreisscheck@gmail.com
          </Link>
        </address>
      </section>

      <section>
        <h2 className={styles.sub}>3. Datenerfassung auf unserer Website</h2>
        <p>
          Es werden nur technische Daten erfasst, die Ihr Browser automatisch
          übermittelt (z. B. IP-Adresse, Browsertyp, Datum/Uhrzeit). Diese Daten
          sind nicht bestimmten Personen zuordenbar.
        </p>
      </section>

      <section>
        <h2 className={styles.sub}>4. Kontaktformular und Anfragen</h2>
        <p>
          Wenn Sie uns per Formular kontaktieren, werden Ihre Angaben zur
          Bearbeitung der Anfrage und für mögliche Rückfragen gespeichert. Diese
          Daten geben wir nicht ohne Ihre Einwilligung weiter.
        </p>
      </section>

      <section>
        <h2 className={styles.sub}>
          5. Nutzung von KI-gestützten Diensten (z. B. OpenAI API)
        </h2>
        <p>
          Diese Website nutzt KI-Dienste (z. B. OpenAI), um Preisberechnungen
          vorzuschlagen. Dabei werden keine personenbezogenen Daten an Dritte
          übermittelt. Es erfolgt keine Profilerstellung oder automatisierte
          Entscheidungsfindung.
        </p>
      </section>

      <section>
        <h2 className={styles.sub}>6. Cookies</h2>
        <p>
          Unsere Website verwendet nur technisch notwendige Cookies. Eine
          Nutzung von Tracking- oder Analyse-Cookies erfolgt derzeit nicht. Sie
          können Cookies über Ihren Browser deaktivieren.
        </p>
      </section>

      <section>
        <h2 className={styles.sub}>7. Ihre Rechte laut DSGVO</h2>
        <ul>
          <li>Auskunft über Ihre gespeicherten Daten</li>
          <li>Berichtigung falscher Daten</li>
          <li>Löschung nicht mehr benötigter Daten</li>
          <li>Widerspruch gegen die Verarbeitung Ihrer Daten</li>
        </ul>
      </section>

      <section>
        <h2 className={styles.sub}>8. Hosting</h2>
        <p>
          Diese Website wird bei Vercel gehostet. Es findet eine
          Datenübertragung in die USA statt. Vercel ist unter dem EU-US Data
          Privacy Framework zertifiziert.
        </p>
      </section>

      <section>
        <h2 className={styles.sub}>9. Externe Links</h2>
        <p>
          Diese Website enthält Links zu externen Seiten. Für deren Inhalte
          übernehmen wir keine Haftung.
        </p>
      </section>

      <section>
        <h2 className={styles.sub}>10. Änderungen</h2>
        <p>
          Wir behalten uns vor, diese Datenschutzerklärung jederzeit anzupassen.
          Letzte Änderung: Juli 2025.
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
