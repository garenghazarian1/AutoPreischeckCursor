// components/autoValidationForm/HsnContext/HSNContext.tsx

"use client";
import React, {
  createContext,
  useReducer,
  useContext,
  ReactNode,
  useEffect,
} from "react";
import type {
  HSNState,
  HSNAction,
  HSNField,
  // CombinedVehicleInfo,
} from "./logic/types";
import { hsnReducer, initialHSNState } from "./logic/reducer";
import { validateHSN } from "./logic/validateHSN";
import { lookupVehicle } from "./logic/lookupVehicle";
import { buildRegistrationDate } from "./logic/buildRegistrationDate";
import { formatPrice, formatRange } from "./logic/formatPriceHelpers";
import { parseKbaDateToYear } from "./logic/parseKbaDateToYear";
import type { HSNErrors } from "./logic/types";

const REIMPORT_MSG =
  'Hinweis zu Re-Importen: Re-Importe können über die Schlüsselnummer "000" leider nicht abgefragt werden. Bitte nutzen Sie stattdessen die Fahrzeugsuche nach Modell auf der Website.';

// Context type
type HSNContextType = {
  state: HSNState;
  dispatch: React.Dispatch<HSNAction>;
  actions: {
    handleFieldChange: (field: HSNField, value: string) => void;
    validateForm: () => boolean;
    fetchVehicle: () => void;
    submitForm: (e: React.FormEvent) => Promise<void>;
    closeResultModal: () => void;
    resetForm: () => void;
  };
};

// Create context
const HSNContext = createContext<HSNContextType | null>(null);

// Provider
export function HSNProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(hsnReducer, initialHSNState);

  // Field labels for error messages
  const fieldLabels: Record<keyof HSNErrors, string> = {
    hsn: "HSN",
    tsn: "TSN",
    km: "km-Stand",
    modelYear: "Baujahr",
    variant: "Variante",
  };

  // -- Actions wiring logic/dispatch --
  const actions = {
    handleFieldChange: (field: HSNField, value: string) => {
      // Special handling for TSN to catch "000"
      if (field === "tsn") {
        dispatch({ type: "UPDATE_FIELD", field, value });
        const tsnTrim = value.trim().toUpperCase();

        if (tsnTrim === "000") {
          // mark invalid & show specific guidance
          dispatch({ type: "SET_ERRORS_PARTIAL", errors: { tsn: true } });
          dispatch({ type: "SET_NOTIFICATION", message: REIMPORT_MSG });
        } else if (/^[A-Z0-9]{3}$/.test(tsnTrim)) {
          // valid 3-char alnum → clear tsn error and any re-import notice
          dispatch({ type: "SET_ERRORS_PARTIAL", errors: { tsn: false } });
          if (state.hsnNotification === REIMPORT_MSG) {
            dispatch({ type: "SET_NOTIFICATION", message: "" });
          }
        }
        return; // stop here, avoid falling through
      }

      if (
        field === "hsn" ||
        field === "kmHSN" ||
        field === "modelYear" ||
        field === "variant"
      ) {
        dispatch({ type: "UPDATE_FIELD", field, value });

        // 👇 Live error clearing
        if (field === "hsn" && /^\d{4}$/.test(value.trim())) {
          dispatch({ type: "SET_ERRORS_PARTIAL", errors: { hsn: false } });
        }
        if (field === "kmHSN" && /^\d+$/.test(value.trim())) {
          dispatch({ type: "SET_ERRORS_PARTIAL", errors: { km: false } });
        }
        if (field === "modelYear" && value.trim() !== "") {
          dispatch({
            type: "SET_ERRORS_PARTIAL",
            errors: { modelYear: false },
          });
        }
        if (field === "variant") {
          const v = value.trim();
          const isValid =
            v === "" || (v.length <= 48 && /^[\p{L}\p{N}\s+\-\/.&]+$/u.test(v));
          if (isValid) {
            dispatch({
              type: "SET_ERRORS_PARTIAL",
              errors: { variant: false },
            });
          }
        }
      } else if (
        field === "registrationDay" ||
        field === "registrationMonth" ||
        field === "registrationYear"
      ) {
        const part = field.replace("registration", "").toLowerCase() as
          | "day"
          | "month"
          | "year";
        dispatch({ type: "UPDATE_REGISTRATION_PART", part, value });
      }
    },

    validateForm: () => {
      const errors = validateHSN({
        hsn: state.hsn,
        tsn: state.tsn,
        km: state.kmHSN,
        modelYear: state.modelYear,
        variant: state.variant,
      });
      dispatch({ type: "SET_ERRORS", errors });
      return !Object.values(errors).some(Boolean);
    },

    fetchVehicle: () => {
      const vehicle = lookupVehicle(state.hsn, state.tsn);
      dispatch({ type: "SET_DETECTED_VEHICLE", vehicle });

      if (vehicle?.tsnAssignmentDate) {
        const minYear = parseKbaDateToYear(vehicle.tsnAssignmentDate);
        dispatch({ type: "SET_MIN_YEAR", year: minYear || null });
      }
    },

    submitForm: async (e: React.FormEvent) => {
      e.preventDefault();

      if (!actions.validateForm()) {
        const missing = Object.entries(state.errors)
          .filter(([, val]) => val)
          .map(([key]) => fieldLabels[key as keyof HSNErrors])
          .join(", ");

        dispatch({
          type: "SET_NOTIFICATION",
          message:
            missing.length > 0
              ? `❗Ungültige Eingaben: ${missing}`
              : "❗Ungültige Eingaben. Bitte prüfen Sie die Felder.",
        });
        return;
      }

      if (!state.detectedVehicle) {
        dispatch({
          type: "SET_NOTIFICATION",
          message: "❗Fahrzeug nicht gefunden.",
        });
        return;
      }

      dispatch({ type: "SET_LOADING", value: true });
      dispatch({ type: "SET_RESPONSE", value: "" });
      dispatch({ type: "SET_NOTIFICATION", message: "" });

      try {
        const payload = {
          hsn: state.hsn,
          tsn: state.tsn,
          modelYear: state.modelYear,
          km: state.kmHSN.trim(),
          variant: state.variant.trim() || undefined,
          brand: state.detectedVehicle.brand,
          model: state.detectedVehicle.model,
          count: state.detectedVehicle.count ?? 0,
          manufacturer: state.detectedVehicle.manufacturer ?? "",
          fuelCode: state.detectedVehicle.fuelCode ?? "",
          powerKw: state.detectedVehicle.powerKw ?? 0,
          powerPs: state.detectedVehicle.powerPs ?? 0,
          engineCc: state.detectedVehicle.engineCc ?? 0,
          axles: state.detectedVehicle.axles ?? 0,
          drivenAxles: state.detectedVehicle.drivenAxles ?? 0,
          seats: state.detectedVehicle.seats ?? 0,
          maxWeight: state.detectedVehicle.maxWeight ?? 0,
          bodyCode: state.detectedVehicle.bodyCode ?? "",
          vehicleClass: state.detectedVehicle.vehicleClass ?? "",
          tsnAssignmentDate: state.detectedVehicle.tsnAssignmentDate ?? "",
          registrationDate:
            buildRegistrationDate(state.registrationDateParts) || undefined,
        };

        const res = await fetch("/api/hsn-price", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        if (!res.ok) {
          dispatch({
            type: "SET_RESPONSE",
            value: `Fehler vom Server: ${res.status}`,
          });
          return;
        }

        const data = await res.json();
        const sourceText =
          data.source === "cache" ? " (gespeichert, letzte 7 Tage)" : " ";

        dispatch({
          type: "SET_RESPONSE",
          value:
            `Günstiger Preis (schneller verkauf): ${formatPrice(
              data.priceLow
            )}\n` +
            `Marktpreis (Marketpreis Durchschnitt): ${formatRange(
              data.priceMarket,
              0.03
            )}\n` +
            `Höchstpreis (Top-Zustand): ${formatRange(
              data.priceHigh,
              0.05
            )}${sourceText}`,
        });

        dispatch({ type: "SET_RESULT_MODAL", value: true });
      } catch {
        dispatch({
          type: "SET_RESPONSE",
          value: "Fehler beim Abrufen des Wertes.",
        });
      } finally {
        dispatch({ type: "SET_LOADING", value: false });
      }
    },

    closeResultModal: () => {
      dispatch({ type: "SET_RESULT_MODAL", value: false });
    },
    resetForm: () => {
      dispatch({ type: "RESET_FORM" });
    },
  };

  // Auto-fetch vehicle when HSN/TSN change
  useEffect(() => {
    const cleanHSN = state.hsn.trim();
    const cleanTSN = state.tsn.trim().toUpperCase();

    const validHSN = /^\d{4}$/.test(cleanHSN);
    const validTSN = /^[A-Z0-9]{3}$/.test(cleanTSN);

    if (validHSN && validTSN && cleanTSN !== "000") {
      actions.fetchVehicle();
    } else {
      dispatch({ type: "SET_DETECTED_VEHICLE", vehicle: null });
      dispatch({
        type: "SET_NOTIFICATION",
        message: cleanTSN === "000" ? REIMPORT_MSG : "",
      });
      dispatch({ type: "SET_MIN_YEAR", year: null });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.hsn, state.tsn]);

  return (
    <HSNContext.Provider value={{ state, dispatch, actions }}>
      {children}
    </HSNContext.Provider>
  );
}

// Hook
export function useHSNContext() {
  const ctx = useContext(HSNContext);
  if (!ctx) throw new Error("useHSNContext must be used within HSNProvider");
  return ctx;
}
