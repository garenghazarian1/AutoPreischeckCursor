// src/components/ModelFormContainer/ModelForm/ModelForm.tsx
"use client";

import styles from "./ModelForm.module.css";
import React from "react";
import { useModelContext } from "@/components/ModelFormContainer/ModelFormContext/ModelFormContext";
import ResultBoxModal from "@/components/ModelFormContainer/ModelResultModal/ResultBoxModal";
import { AnimatePresence, motion } from "framer-motion";
import FancyLoader from "@/components/fancyLoader/FancyLoader";

import BrandInput from "./BrandInput/BrandInput";
import ModelInput from "./ModelInput/ModelInput";
import RegistrationDateInput from "./RegistrationDateInput/RegistrationDateInput";
import KmInput from "./KmInput/KmInput";
import VehicleTypeInput from "./VehicleTypeInput/VehicleTypeInput";
import BodyDetailsInput from "./BodyDetailsInput/BodyDetailsInput";
import ArtZustandInput from "./ArtZustandInput/ArtZustandInput";
import KraftstoffartInput from "./KraftstoffartInput/KraftstoffartInput";
import LeistungInput from "./LeistungInput/LeistungInput";
import AntriebGetriebeInput from "./AntriebGetriebeInput/AntriebGetriebeInput";
import ExterieurInput from "./ExterieurInput/ExterieurInput";
import AnhaengerkupplungInput from "./AnhaengerkupplungInput/AnhaengerkupplungInput";
import EinparkhilfeInput from "./EinparkhilfeInput/EinparkhilfeInput";
import TempomatInput from "./TempomatInput/TempomatInput";
import WeitereAusstattungInput from "./WeitereAusstattungInput/WeitereAusstattungInput";
import VariantInput from "./VariantInput/VariantInput";
import InteriorMaterialInput from "./InteriorMaterialInput/InteriorMaterialInput";
import KlimatisierungInput from "./KlimatisierungInput/KlimatisierungInput";
import InnenExtrasInput from "./InnenExtrasInput/InnenExtrasInput";
import HuMinGueltigInput from "./HuMinGueltigInput/HuMinGueltigInput";

type ApiResponse = {
  error?: string;
  source?: "ai" | "cache";
  answer?: string; // present on fresh AI call (cache miss)
  year?: number;
  priceLow?: number | null; // always present in saved docs
  priceMarket?: number | null;
  priceHigh?: number | null;
  createdAt?: string;
};

// NEW — small helper to notify the billboards to refresh once
function notifyUsageRefresh() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent("usage:refresh", {
        detail: { reason: "submit", route: "model-price-cache" },
      })
    );
  }
}

export default function ModelForm() {
  const { state, actions } = useModelContext();

  const [loading, setLoading] = React.useState(false);
  const [apiError, setApiError] = React.useState<string | null>(null);

  // Modal
  const [modalOpen, setModalOpen] = React.useState(false);
  const [modalContent, setModalContent] = React.useState<string>("");
  const [modalMeta, setModalMeta] = React.useState<{
    year?: number;
    usedModel?: string;
    usedEndpoint?: "chat" | "responses";
  }>();

  // Toggle for “Weitere Filter …”
  const [showFilters, setShowFilters] = React.useState(false);
  const filtersId = "more-filters";
  const toggleId = "filters-toggle-btn";

  // Helper: scroll to the first invalid control
  const scrollToFirstInvalid = React.useCallback(() => {
    const firstInvalid = document.querySelector<HTMLElement>(
      '[data-invalid="true"], [aria-invalid="true"]'
    );
    if (firstInvalid) {
      try {
        firstInvalid.focus({ preventScroll: true });
      } catch {}
      firstInvalid.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiError(null);

    const ok = actions.validateForm?.() ?? true;
    if (!ok) {
      requestAnimationFrame(() => {
        requestAnimationFrame(scrollToFirstInvalid);
      });
      return;
    }

    setLoading(true);
    try {
      const payload = {
        brand: state.brand.trim(),
        model: state.model.trim(),
        variant: state.variant?.trim() || undefined,
        // ensure digits only (route requires /^\d+$/)
        km: state.km.trim().replace(/\D/g, ""),
        registrationDate: {
          month: state.registrationDate.month.trim(),
          year: state.registrationDate.year.trim(),
        },
        vehicleType: state.vehicleType || undefined,
        towHitch: state.towHitch || undefined,

        // BodyDetails (optional)
        seats: state.seats || undefined,
        doors: state.doors || undefined,
        slidingDoor: state.slidingDoor || undefined,

        // Zustand + Kraftstoffart
        condition: state.condition || undefined,
        fuelType: state.fuelType || undefined,

        // Leistung
        powerMin: state.powerMin || undefined,
        powerMax: state.powerMax || undefined,
        powerUnit: state.powerUnit || undefined,

        // Antrieb/Getriebe
        driveType: state.driveType || undefined,
        transmission: state.transmission || undefined,

        // Exterieur
        exteriorColor: state.exteriorColor || undefined,
        finishMatt: state.finishMatt || undefined,
        finishMetallic: state.finishMetallic || undefined,

        huValidMin: state.huValidMin || undefined,

        // Einparkhilfe (only send if any selected)
        parkAssist:
          state.parkAssist && state.parkAssist.length > 0
            ? state.parkAssist
            : undefined,

        // Tempomat ("" means Beliebig, so omit)
        tempomat: state.tempomat || undefined,

        // Weitere Ausstattung (only send if any selected)
        extras:
          state.extras && state.extras.length > 0 ? state.extras : undefined,

        // NEW: Innenausstattung (multi-select)
        interiorMaterials:
          state.interiorMaterials && state.interiorMaterials.length > 0
            ? state.interiorMaterials
            : undefined,
        // Klimatisierung (radio; "" means Beliebig → omit)
        climateControl: state.climateControl || undefined,

        // NEW: Innen-Extras (multi-select) – only send if any selected
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        interiorExtras:
          state.interiorExtras && state.interiorExtras.length > 0
            ? state.interiorExtras
            : undefined,
      };

      if (process.env.NODE_ENV !== "production") {
        console.log("[ModelForm] submitting payload:", payload);
      }

      const res = await fetch("/api/model-price-cache", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        cache: "no-store",
      });

      const data: ApiResponse = await res.json();
      if (!res.ok) throw new Error(data?.error || "Unbekannter Fehler");

      const eur = (n?: number | null) =>
        typeof n === "number"
          ? new Intl.NumberFormat("de-DE").format(n) + " €"
          : "—";

      const fallbackAnswer =
        `Günstiger Preis (schneller verkauf): ${eur(data.priceLow)}\n` +
        `Marktpreis (Marketpreis Durchschnitt): ca. ${eur(
          data.priceMarket
        )}\n` +
        `Höchstpreis (Top-Zustand): ${eur(data.priceHigh)}`;

      console.log("[ModelForm] response source:", data.source);

      setModalContent(data.answer || fallbackAnswer);
      setModalMeta({
        year: typeof data.year === "number" ? data.year : undefined,
        usedModel: "gpt-5-mini",
        usedEndpoint: "chat",
      });
      setModalOpen(true);
      notifyUsageRefresh();
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "Fehler beim Verarbeiten der Anfrage.";
      setApiError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {loading && <FancyLoader label="KI" />}
      <header className={styles.formHeader}>
        <h2 className={styles.formTitle}>Fahrzeugsuche nach Modell</h2>
        <div className={styles.titleUnderline} />
      </header>

      <form onSubmit={handleSubmit} className={styles.form} aria-busy={loading}>
        <BrandInput animationDelay={0.2} />
        <ModelInput animationDelay={0.4} />
        <VariantInput animationDelay={0.5} />
        <RegistrationDateInput animationDelay={0.6} />
        <KmInput animationDelay={0.8} />

        {/* Primary actions */}
        <div className={styles.actions}>
          <button
            type="submit"
            disabled={loading}
            className={`${styles.btn} ${styles.btnPrimary}`}
          >
            {loading ? "Berechne…" : "Preis berechnen"}
          </button>
          <button
            type="button"
            onClick={actions.resetForm}
            disabled={loading}
            className={`${styles.btn} ${styles.btnSecondary}`}
          >
            Zurücksetzen
          </button>
        </div>

        {/* Toggle button */}
        <div className={styles.filtersToggleRow}>
          <button
            id={toggleId}
            type="button"
            className={`${styles.btn} ${styles.btnLink}`}
            aria-expanded={showFilters}
            aria-controls={filtersId}
            onClick={() => setShowFilters((v) => !v)}
          >
            {showFilters ? "Weitere Filter verbergen" : "Weitere Filter …"}
          </button>
        </div>

        {/* Collapsible (animated) filter section with bottom actions inside */}
        <AnimatePresence initial={false}>
          {showFilters && (
            <motion.div
              id={filtersId}
              role="region"
              aria-labelledby={toggleId}
              className={styles.moreFilters}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              style={{ overflow: "hidden" }}
            >
              <div className={styles.componentMargin}></div>
              <VehicleTypeInput animationDelay={1.0} />
              <BodyDetailsInput animationDelay={1.2} />
              <ArtZustandInput animationDelay={1.3} name="zustand" />
              <HuMinGueltigInput animationDelay={1.4} />.
              <KraftstoffartInput animationDelay={1.4} />
              <LeistungInput animationDelay={1.5} />
              <AntriebGetriebeInput animationDelay={1.6} />
              <ExterieurInput animationDelay={1.7} />
              <AnhaengerkupplungInput animationDelay={1.8} />
              <EinparkhilfeInput animationDelay={1.9} />
              <TempomatInput animationDelay={2.0} />
              <WeitereAusstattungInput animationDelay={2.1} />
              <InteriorMaterialInput animationDelay={2.2} />
              <KlimatisierungInput animationDelay={2.25} />
              <InnenExtrasInput animationDelay={2.24} />
              {/* Bottom actions inside the collapsible */}
              <div className={styles.actions}>
                <button
                  type="submit"
                  disabled={loading}
                  className={`${styles.btn} ${styles.btnPrimary}`}
                >
                  {loading ? "Berechne…" : "Preis berechnen"}
                </button>
                <button
                  type="button"
                  onClick={actions.resetForm}
                  disabled={loading}
                  className={`${styles.btn} ${styles.btnSecondary}`}
                >
                  Zurücksetzen
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </form>

      {apiError && (
        <p role="alert" className={styles.errorText} style={{ marginTop: 12 }}>
          {apiError}
        </p>
      )}

      <ResultBoxModal
        open={modalOpen}
        content={modalContent}
        meta={modalMeta}
        onClose={() => setModalOpen(false)}
      />
    </>
  );
}
