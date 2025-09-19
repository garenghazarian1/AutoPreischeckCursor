"use client";

import Link from "next/link";
import styles from "./Footer.module.css";
import { motion } from "framer-motion";
import FooterInstallButton from "../pwa/FooterInstallButton";
import SocialLinks from "../SocialLinks/SocialLinks";
import FooterInstallButtonIOS from "../pwa/FooterInstallButtonIOS";

export default function Footer() {
  return (
    <motion.footer
      className={styles.footer}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      aria-label="Seitenfuß"
    >
      <div className={styles.links}>
        <Link href="/legal/impressum">Impressum</Link>
        <Link href="/legal/privacy-policy">Datenschutzerklärung</Link>
        <Link href="/legal/terms-of-use">Nutzungsbedingungen</Link>
        <Link href="/legal/cookies">Cookie-Hinweis</Link>
      </div>

      <div className={styles.downloadApp}>
        <FooterInstallButton showEverywhere />
      </div>
      <div className={styles.downloadApp}>
        <FooterInstallButtonIOS showEverywhere />
      </div>

      <p className={styles.disclaimer}>
        Hinweis: Die auf dieser Website bereitgestellten Preisangaben sind
        Schätzwerte und stellen kein verbindliches Angebot dar.
      </p>
      <SocialLinks />

      <p className={styles.copy}>
        © {new Date().getFullYear()} autopreisscheck.de - KI-gestützte
        Fahrzeugbewertung
      </p>
    </motion.footer>
  );
}
