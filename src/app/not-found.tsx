"use client";

import Link from "next/link";
import styles from "./not-found.module.css";
import Image from "next/image";

export default function NotFound() {
  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <Image
          src="/images/car-logo.svg" // must start with slash for /public
          alt="Logo"
          width={120} // set your desired width
          height={60} // set your desired height
          className={styles.logo}
        />

        <h1 className={styles.title}>Seite nicht gefunden (404)</h1>
        <p className={styles.message}>
          Die angeforderte Seite existiert nicht oder wurde verschoben.
        </p>

        <Link href="/" className={styles.button}>
          Zurück zur Startseite
        </Link>
      </div>
    </div>
  );
}
