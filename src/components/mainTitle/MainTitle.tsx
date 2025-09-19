"use client";
import { motion } from "framer-motion";
import Image from "next/image";
import styles from "./MainTitle.module.css";
import MoreMenu from "@/components/MoreMenu/MoreMenu";

export default function MainTitle() {
  return (
    <>
      <div className={styles.titleContainer}>
        <div className={styles.moreMenuFixed}>
          <MoreMenu />
        </div>
        {/* Neon lines + animated logo (behind the title) */}
        <div className={styles.neonLines} aria-hidden>
          <i className={`${styles.line} ${styles.left}`} />

          <i className={`${styles.line} ${styles.right}`} />
        </div>

        <motion.h2
          className={styles.mainTitle}
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <div className={styles.titleStack}>
            <Image
              src="/images/car-logo.svg"
              alt=""
              width={64}
              height={64}
              className={styles.brandIcon}
              priority
            />
            <div className={styles.siteName}>
              Autoprei<span className={styles.siteNameSS}>ss</span>check.de
            </div>
            <div className={styles.aiCore}>ANGETRIEBEN VON KI</div>
          </div>
        </motion.h2>
      </div>
    </>
  );
}
