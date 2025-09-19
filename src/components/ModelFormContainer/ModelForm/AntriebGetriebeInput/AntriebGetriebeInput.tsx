// src/components/ModelFormContainer/ModelForm/AntriebGetriebeInput/AntriebGetriebeInput.tsx
"use client";

import { motion } from "framer-motion";
import styles from "./AntriebGetriebeInput.module.css";
import { useModelContext } from "@/components/ModelFormContainer/ModelFormContext/ModelFormContext";
import type {
  DriveType,
  TransmissionType,
} from "@/components/ModelFormContainer/ModelFormContext/logic/model.types";

const DRIVE_OPTIONS: DriveType[] = [
  "Beliebig",
  "Allrad",
  "Frontantrieb",
  "Heckantrieb",
];

const GEARBOX_OPTIONS: TransmissionType[] = [
  "Beliebig",
  "Automatik",
  "Halbautomatik",
  "Schaltgetriebe",
];

export default function AntriebGetriebeInput({
  animationDelay = 1.6,
}: {
  animationDelay?: number;
}) {
  const { state, actions } = useModelContext();

  // Map "Beliebig" -> "" in state
  const setDrive = (v: DriveType) =>
    actions.handleFieldChange("driveType", v === "Beliebig" ? "" : v);
  const clearDrive = () => actions.handleFieldChange("driveType", "");

  const setGearbox = (v: TransmissionType) =>
    actions.handleFieldChange("transmission", v === "Beliebig" ? "" : v);
  const clearGearbox = () => actions.handleFieldChange("transmission", "");

  const isDriveChecked = (opt: DriveType) =>
    opt === "Beliebig"
      ? state.driveType === "" || state.driveType === "Beliebig"
      : state.driveType === opt;

  const isGearboxChecked = (opt: TransmissionType) =>
    opt === "Beliebig"
      ? state.transmission === "" || state.transmission === "Beliebig"
      : state.transmission === opt;

  return (
    <motion.div
      className={styles.container}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: animationDelay }}
    >
      {/* Antriebsart */}
      <div className={styles.fieldBlock}>
        <div className={styles.groupTitle}>Antriebsart</div>
        <div
          className={styles.segmented}
          role="radiogroup"
          aria-label="Antriebsart"
        >
          {DRIVE_OPTIONS.map((opt) => {
            const id = `drive-${opt.toLowerCase()}`;
            const checked = isDriveChecked(opt);
            return (
              <label key={opt} htmlFor={id} className={styles.segment}>
                <input
                  id={id}
                  type="radio"
                  name="driveType"
                  value={opt}
                  className={styles.input}
                  checked={checked}
                  onChange={() => {
                    // NEW: debug log
                    if (process.env.NODE_ENV !== "production") {
                      console.log("[Drive] select:", opt);
                    }
                    setDrive(opt);
                  }}
                />
                <span className={styles.text}>{opt}</span>
                <span className={styles.bg} aria-hidden="true" />
              </label>
            );
          })}
          {state.driveType !== "" && state.driveType !== "Beliebig" && (
            <button
              type="button"
              className={styles.clearIcon}
              onClick={clearDrive}
              aria-label="Antriebsart zurücksetzen"
              title="Zurücksetzen"
            >
              {"\u274C\uFE0E"}
            </button>
          )}
        </div>
      </div>

      {/* Getriebe */}
      <div className={styles.fieldBlock}>
        <div className={styles.groupTitle}>Getriebe</div>
        <div
          className={styles.segmented}
          role="radiogroup"
          aria-label="Getriebe"
        >
          {GEARBOX_OPTIONS.map((opt) => {
            const id = `gearbox-${opt.toLowerCase()}`;
            const checked = isGearboxChecked(opt);
            return (
              <label key={opt} htmlFor={id} className={styles.segment}>
                <input
                  id={id}
                  type="radio"
                  name="transmission"
                  value={opt}
                  className={styles.input}
                  checked={checked}
                  onChange={() => {
                    // NEW: debug log
                    if (process.env.NODE_ENV !== "production") {
                      console.log("[Gearbox] select:", opt);
                    }
                    setGearbox(opt);
                  }}
                />
                <span className={styles.text}>{opt}</span>
                <span className={styles.bg} aria-hidden="true" />
              </label>
            );
          })}
          {state.transmission !== "" && state.transmission !== "Beliebig" && (
            <button
              type="button"
              className={styles.clearIcon}
              onClick={clearGearbox}
              aria-label="Getriebe zurücksetzen"
              title="Zurücksetzen"
            >
              {"\u274C\uFE0E"}
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}
