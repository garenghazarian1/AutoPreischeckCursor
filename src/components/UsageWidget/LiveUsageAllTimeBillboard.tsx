"use client";

import * as React from "react";
import { motion, useMotionValue, useTransform, animate } from "framer-motion";
import styles from "./LiveUsageBillboard.module.css"; // reuse same CSS

type Counts = { total: number; ai: number; cache: number; error: number };
type AlltimeUsage = {
  routes: Record<string, Counts>;
  grandTotal: number;
};

export default function LiveUsageAllTimeBillboard() {
  const [error, setError] = React.useState<string | null>(null);

  const mv = useMotionValue(0);
  const text = useTransform(mv, (v) => Math.floor(v).toLocaleString("de-DE"));

  const refresh = React.useCallback(async () => {
    try {
      setError(null);
      const res = await fetch("/api/usage/alltime", { cache: "no-store" });
      const data: AlltimeUsage = await res.json();
      if (!res.ok) {
        throw new Error(
          (data as unknown as { error?: string })?.error || "Fehler beim Laden"
        );
      }
      animate(mv, data.grandTotal ?? 0, { duration: 0.6, type: "tween" });
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }, [mv]);

  // initial load once
  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!cancelled) await refresh();
    })();
    return () => {
      cancelled = true;
    };
  }, [refresh]);

  // refresh after successful submits (HSN/Model)
  React.useEffect(() => {
    const onRefresh = () => refresh();
    if (typeof window !== "undefined") {
      window.addEventListener("usage:refresh", onRefresh);
    }
    return () => {
      if (typeof window !== "undefined") {
        window.removeEventListener("usage:refresh", onRefresh);
      }
    };
  }, [refresh]);

  return (
    <section className={styles.wrap} aria-live="polite" aria-atomic="true">
      <div className={styles.backGlow} />

      <div className={styles.topRow}>
        <div className={styles.livePill}>
          <span className={styles.dot} />
          live
        </div>
        <div className={styles.date}>gesamt</div>
      </div>

      {/* INLINE ROW: tagline + count + subline */}
      <div className={styles.inlineRow}>
        <p className={styles.tagline}>
          Schon jetzt vertrauen Nutzer auf unseren Preisscheck
        </p>

        <motion.div
          className={`${styles.count} ${styles.countInline}`}
          initial={{ opacity: 0, y: 10, filter: "blur(8px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.6 }}
        >
          <motion.span>{text}</motion.span>
        </motion.div>

        <p className={`${styles.subline} ${styles.sublineInline}`}>
          Gesamtanfragen
        </p>
      </div>

      {error && (
        <p className={styles.error}>
          (Verbindungsproblem - Seite neu laden, um es erneut zu versuchen)
        </p>
      )}
    </section>
  );
}
