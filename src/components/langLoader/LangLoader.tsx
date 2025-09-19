// components/LangLoader.tsx
"use client";
import Image from "next/image";
import styles from "./LangLoader.module.css";

export default function LangLoader() {
  return (
    <div className={styles.overlay}>
      <div className={styles.loaderContainer}>
        <div className={styles.imageSpinner}>
          <Image
            src="/images/car-logo.svg"
            alt="Car Logo"
            width={100}
            height={100}
            className={styles.image}
            priority
          />
        </div>
        <p className={styles.text}>🌐 Lade...</p>
      </div>
    </div>
  );
}
