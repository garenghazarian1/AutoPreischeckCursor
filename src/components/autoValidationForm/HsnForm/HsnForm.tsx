// src/components/autoValidationForm/HsnForm/HsnForm.tsx
"use client";

import { motion } from "framer-motion";
import styles from "./HsnForm.module.css";
import InputTooltip from "@/components/autoValidationForm/inputTooltip/InputTooltip";
import DetectedVehicleBox from "./DetectedVehicleBox/DetectedVehicleBox";
import KmInput from "./KmInput/KmInput";
import RegistrationDateInput from "./RegistrationDateInput/RegistrationDateInput";
import ModelYearInput from "./ModelYearInput/ModelYearInput";
import { useHSNContext } from "@/components/autoValidationForm/HsnContext/HSNContext";

// ── NEW: small helper to ping the usage billboards once per submit
function notifyUsageRefresh() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent("usage:refresh", {
        detail: { reason: "submit", route: "hsn-price" },
      })
    );
  }
}

export default function HsnForm() {
  const { state, actions } = useHSNContext();

  // Only for display:
  const brand = state.detectedVehicle?.brand || "";
  const model = state.detectedVehicle?.model || "";

  const {
    hsn,
    tsn,
    variant,
    errors,
    hsnNotification,
    detectedVehicle,
    minYear,
  } = state;

  const { handleFieldChange, submitForm } = actions;

  // Show detected only if both fields are present
  const showDetected = Boolean(brand && model);

  // ── NEW: wrap original submit so we can dispatch the refresh event once
  const handleSubmit = async (e: React.FormEvent) => {
    // let the existing logic run
    try {
      await submitForm(e);
    } finally {
      // whether success or error, the counters changed on the backend,
      // so tell the billboards to fetch once.
      notifyUsageRefresh();
    }
  };

  return (
    <>
      <motion.h2
        className={styles.titleForm}
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1 }}
      >
        HSN/TSN Preisrechner
      </motion.h2>
      <form className={styles.form} onSubmit={handleSubmit}>
        <div className={styles.inputLine}>
          {/* HSN */}
          <motion.div
            className={styles.inputGroup}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
          >
            <input
              type="text"
              value={hsn}
              onChange={(e) => handleFieldChange("hsn", e.target.value)}
              className={`${styles.input} ${
                errors.hsn ? styles.inputError : ""
              }`}
              placeholder="HSN (4-stellig)"
            />
            {hsn && (
              <span
                className={styles.clearIcon}
                onClick={() => handleFieldChange("hsn", "")}
              >
                {"\u274C\uFE0E"}
              </span>
            )}
            <InputTooltip
              imageSrc="/images/HSN.jpg"
              altText="HSN-Beispiel"
              message="HSN = Feld 2.1. Das ist der 4-stellige Herstellerschlüssel."
            />
          </motion.div>

          {/* TSN */}
          <motion.div
            className={styles.inputGroup}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
          >
            <input
              type="text"
              value={tsn}
              onChange={(e) => handleFieldChange("tsn", e.target.value)}
              className={`${styles.input} ${
                errors.tsn ? styles.inputError : ""
              }`}
              placeholder="TSN (3 Zeichen)"
              autoComplete="off"
            />
            {tsn && (
              <span
                className={styles.clearIcon}
                onClick={() => handleFieldChange("tsn", "")}
              >
                {"\u274C\uFE0E"}
              </span>
            )}
            <InputTooltip
              imageSrc="/images/TSN.jpg"
              altText="TSN-Beispiel"
              message="TSN = Feld 2.2. Gibt Modell und Motorvariante an."
            />
          </motion.div>

          {/* Variante (optional) */}
          <motion.div
            className={styles.inputGroup}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.85 }}
          >
            <input
              type="text"
              value={variant}
              onChange={(e) => handleFieldChange("variant", e.target.value)}
              className={`${styles.input} ${
                errors.variant ? styles.inputError : ""
              }`}
              placeholder="Variante (optional, z. B. GTI, M3, AMG...)"
              autoComplete="off"
            />
            {variant && (
              <span
                className={styles.clearIcon}
                onClick={() => handleFieldChange("variant", "")}
                title="Variante löschen"
                aria-label="Variante löschen"
              >
                {"\u274C\uFE0E"}
              </span>
            )}
          </motion.div>
        </div>

        {/* KM, Model Year, Registration Date */}
        <div className={styles.inputLine}>
          <KmInput />
          <ModelYearInput minYear={minYear} />
          <RegistrationDateInput minYear={minYear} />
        </div>

        {/* Error Notification */}
        {hsnNotification && (
          <p className={styles.errorNotification}>{hsnNotification}</p>
        )}

        <motion.div
          className={styles.inputGroup}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.0 }}
        >
          <button className={styles.submitButton} type="submit">
            Preis berechnen
          </button>
          <button
            className={styles.resetButton}
            type="button"
            onClick={actions.resetForm}
            style={{ marginLeft: "1rem" }}
          >
            Zurücksetzen
          </button>
        </motion.div>

        {/* Detected Result Box */}
        {showDetected && detectedVehicle && (
          <DetectedVehicleBox detectedVehicle={detectedVehicle} />
        )}
      </form>
    </>
  );
}
