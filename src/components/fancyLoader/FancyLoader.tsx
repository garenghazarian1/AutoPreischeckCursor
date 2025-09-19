"use client";
import styles from "./FancyLoader.module.css";

export default function FancyLoader({ label = "KI" }: { label?: string }) {
  return (
    <div className={styles.overlay} role="status" aria-live="polite">
      <div className={styles.loaderContainer}>
        <div className={styles.ring} aria-label="Loading" />
        <p className={styles.text}>{label}</p>
      </div>
    </div>
  );
}
