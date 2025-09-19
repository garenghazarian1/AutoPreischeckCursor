// src/components/ModelFormContainer/ModelFormContext/ModelFormContext.tsx
"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
} from "react";
import type {
  ModelContextValue,
  ModelErrors,
  ModelField,
  ParkAssistOption,
  ExtraOption,
  InteriorMaterial,
  InteriorExtraOption,
} from "@/components/ModelFormContainer/ModelFormContext/logic/model.types";
import { modelReducer, initialModelState } from "./logic/reducer";
import { toSlug } from "./logic/brand.utils";
import { makeBrandOptions } from "./logic/selectors";
import {
  getBrandSlugs,
  getModelsForBrand,
} from "@/components/ModelFormContainer/ModelFormContext/logic/models.service";

const ModelContext = createContext<ModelContextValue | null>(null);

// 🔎 tiny dev logger (no-op in production)
const logDev = (...args: unknown[]) => {
  if (process.env.NODE_ENV !== "production") {
    // eslint-disable-next-line no-console
    console.log("[ModelContext]", ...args);
  }
};

// Local helper for KM input
const sanitizeKmInput = (raw: string) => {
  const digits = raw.replace(/\D/g, "");
  const trimmed = digits.slice(0, 7);
  return trimmed.replace(/^0+(?=\d)/, "");
};

// Local helper for Variant (trim spaces, collapse, cap length)  ← NEW
const sanitizeVariantInput = (raw: string) => {
  return raw.replace(/\s+/g, " ").trim().slice(0, 48);
};

export function ModelFormProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(modelReducer, initialModelState);

  const [brandSlugs, setBrandSlugs] = useState<string[]>([]);
  const [modelOptions, setModelOptions] = useState<string[]>([]);

  // Load brand slugs once
  useEffect(() => {
    let mounted = true;
    logDev("fetch brand slugs…");
    getBrandSlugs()
      .then((slugs) => {
        if (!mounted) return;
        setBrandSlugs(slugs);
        logDev("brand slugs loaded:", slugs.length);
      })
      .catch((e) => {
        logDev("brand slugs failed:", e);
        if (mounted) setBrandSlugs([]);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const brandOptions = useMemo(
    () => makeBrandOptions(brandSlugs),
    [brandSlugs]
  );

  const brandSlug = useMemo(() => toSlug(state.brand), [state.brand]);

  const isModelEnabled = useMemo(
    () => Boolean(brandSlug && brandSlugs.includes(brandSlug)),
    [brandSlug, brandSlugs]
  );

  // Load models when brand is valid
  useEffect(() => {
    let mounted = true;
    if (!isModelEnabled) {
      setModelOptions([]);
      return;
    }
    logDev("fetch models for brand:", brandSlug);
    getModelsForBrand(brandSlug)
      .then((models) => {
        if (!mounted) return;
        setModelOptions(models);
        logDev("models loaded:", models.length);
      })
      .catch((e) => {
        logDev("models failed:", e);
        if (mounted) setModelOptions([]);
      });
    return () => {
      mounted = false;
    };
  }, [isModelEnabled, brandSlug]);

  // ---- Actions ----
  const liveValidateRequiredField = (field: ModelField, rawValue: string) => {
    // Only run after submit; create a tiny partial error bag.
    if (!state.hasSubmitted) return;

    const errs: ModelErrors = {};
    const now = new Date();
    const currentYear = now.getFullYear();

    if (field === "brand") {
      const validBrand =
        !!rawValue.trim() && brandSlugs.includes(toSlug(rawValue));
      errs.brand = validBrand ? undefined : "Bitte Marke wählen.";
    }

    // ✅ Accept free-text model: only require non-empty
    if (field === "model") {
      const validModel = !!rawValue.trim();
      errs.model = validModel ? undefined : "Bitte Modell eingeben.";
    }

    if (field === "registrationMonth" || field === "registrationYear") {
      const month =
        field === "registrationMonth" ? rawValue : state.registrationDate.month;
      const year =
        field === "registrationYear" ? rawValue : state.registrationDate.year;

      const m = Number(month);
      const y = Number(year);

      // Required: both month & year
      let hasGroupError = false;

      if (!year) {
        errs.registrationYear = "Bitte Jahr wählen.";
        hasGroupError = true;
      } else if (Number.isNaN(y) || y < 1970 || y > currentYear) {
        errs.registrationYear = `Jahr muss zwischen ${1970} und ${currentYear} liegen.`;
        hasGroupError = true;
      } else {
        errs.registrationYear = undefined;
      }

      if (!month) {
        errs.registrationMonth = "Bitte Monat wählen.";
        hasGroupError = true;
      } else if (Number.isNaN(m) || m < 1 || m > 12) {
        errs.registrationMonth = "Monat muss zwischen 01 und 12 liegen.";
        hasGroupError = true;
      } else {
        errs.registrationMonth = undefined;
      }

      errs.registrationDate = hasGroupError
        ? "Bitte Erstzulassung (Monat & Jahr) wählen."
        : undefined;
    }

    if (field === "km") {
      const clean = sanitizeKmInput(rawValue);
      if (!clean) {
        errs.km = "Bitte Kilometerstand angeben.";
      } else {
        const kmNum = Number(clean);
        errs.km =
          Number.isInteger(kmNum) && kmNum >= 0 && kmNum <= 9_999_999
            ? undefined
            : "Bitte gültige Kilometerzahl (0-9.999.999) eingeben.";
      }
    }

    if (Object.keys(errs).length) {
      dispatch({ type: "SET_ERRORS_PARTIAL", errors: errs });
    }
  };

  const handleFieldChange = (field: ModelField, value: string) => {
    // supports: brand, model, registrationMonth, registrationYear,
    // km, towHitch, vehicleType, seats, doors, slidingDoor,
    // condition, fuelType, driveType, transmission,
    // powerUnit, powerMin, powerMax, exteriorColor, finishMatt, finishMetallic, tempomat
    // variant
    // interiorMaterial
    if (field === "km") {
      const clean = sanitizeKmInput(value);
      logDev("field change:", field, "→", clean);
      dispatch({ type: "UPDATE_FIELD", field, value: clean });
      liveValidateRequiredField("km", clean);
      return;
    }

    if (field === "variant") {
      const clean = sanitizeVariantInput(value);
      logDev("field change:", field, "→", clean);
      dispatch({ type: "UPDATE_FIELD", field, value: clean });
      return;
    }

    // Klimatisierung: trim and map "Beliebig" -> ""
    if (field === "climateControl") {
      const clean = value.trim() === "Beliebig" ? "" : value.trim();
      logDev("field change:", field, "→", clean);
      dispatch({ type: "UPDATE_FIELD", field, value: clean });
      return;
    }

    // HU mind. gültig: trim and map "Beliebig" -> ""
    if (field === "huValidMin") {
      const clean = value.trim() === "Beliebig" ? "" : value.trim();
      logDev("field change:", field, "→", clean);
      dispatch({ type: "UPDATE_FIELD", field, value: clean });
      return;
    }

    logDev("field change:", field, "→", value);
    dispatch({ type: "UPDATE_FIELD", field, value });

    // live re-validate required fields after first submit
    if (
      field === "brand" ||
      field === "model" ||
      field === "registrationMonth" ||
      field === "registrationYear"
    ) {
      liveValidateRequiredField(field, value);
    }
  };

  const setKm = (value: string) => {
    const clean = sanitizeKmInput(value);
    logDev("setKm:", clean);
    dispatch({ type: "UPDATE_FIELD", field: "km", value: clean });
    liveValidateRequiredField("km", clean);
  };

  const setRegistrationDate = (month: string, year: string) => {
    logDev("setRegistrationDate:", { month, year });
    dispatch({ type: "SET_REGISTRATION_DATE", month, year });
    // Re-validate group if we've already submitted
    if (state.hasSubmitted) {
      liveValidateRequiredField("registrationMonth", month);
      liveValidateRequiredField("registrationYear", year);
    }
  };

  const setErrorsPartial = (errors: ModelErrors) => {
    logDev("setErrorsPartial:", errors);
    dispatch({ type: "SET_ERRORS_PARTIAL", errors });
  };

  // Einparkhilfe helpers
  const toggleParkAssist = (option: ParkAssistOption) => {
    logDev("toggle parkAssist:", option);
    dispatch({ type: "TOGGLE_PARK_ASSIST", option });
  };
  const clearParkAssist = () => {
    logDev("clear parkAssist");
    dispatch({ type: "CLEAR_PARK_ASSIST" });
  };

  // ✅ WeitereAusstattung helpers
  const toggleExtras = (option: ExtraOption) => {
    logDev("toggle extras:", option);
    dispatch({ type: "TOGGLE_EXTRAS", option });
  };
  const clearExtras = () => {
    logDev("clear extras");
    dispatch({ type: "CLEAR_EXTRAS" });
  };

  // ✅ Innenausstattung (Material) — multi-select helpers
  const toggleInteriorMaterial = (option: InteriorMaterial) => {
    logDev("toggle interiorMaterial:", option);
    dispatch({ type: "TOGGLE_INTERIOR_MATERIAL", option });
  };
  const clearInteriorMaterials = () => {
    logDev("clear interiorMaterials");
    dispatch({ type: "CLEAR_INTERIOR_MATERIALS" });
  };

  // ✅ Innen-Extras (multi-select) helpers
  const toggleInteriorExtra = (option: InteriorExtraOption) => {
    logDev("toggle interiorExtra:", option);
    dispatch({ type: "TOGGLE_INTERIOR_EXTRA", option });
  };
  const clearInteriorExtras = () => {
    logDev("clear interiorExtras");
    dispatch({ type: "CLEAR_INTERIOR_EXTRAS" });
  };

  // Validation on "Search": REQUIRED fields (brand, model, month+year, km)
  const validateForm = () => {
    const errs: ModelErrors = {};
    const { registrationDate } = state;
    const now = new Date();
    const currentYear = now.getFullYear();

    const monthNum = Number(registrationDate.month);
    const yearNum = Number(registrationDate.year);

    // Brand (required + must exist)
    if (!state.brand.trim()) {
      errs.brand = "Bitte Marke wählen.";
    } else if (!brandSlugs.includes(toSlug(state.brand))) {
      errs.brand = "Diese Marke ist nicht in der Datenbank.";
    }

    // ✅ Model (required; free text allowed)
    if (!state.model.trim()) {
      errs.model = "Bitte Modell eingeben.";
    }

    // Registration date: BOTH required
    let hasRegError = false;

    if (!registrationDate.year) {
      errs.registrationYear = "Bitte Jahr wählen.";
      hasRegError = true;
    } else if (
      Number.isNaN(yearNum) ||
      yearNum < 1970 ||
      yearNum > currentYear
    ) {
      errs.registrationYear = `Jahr muss zwischen ${1970} und ${currentYear} liegen.`;
      hasRegError = true;
    }

    if (!registrationDate.month) {
      errs.registrationMonth = "Bitte Monat wählen.";
      hasRegError = true;
    } else if (Number.isNaN(monthNum) || monthNum < 1 || monthNum > 12) {
      errs.registrationMonth = "Monat muss zwischen 01 und 12 liegen.";
      hasRegError = true;
    }

    if (hasRegError) {
      errs.registrationDate = "Bitte Erstzulassung (Monat & Jahr) wählen.";
    }

    // KM: required + bounds
    if (!state.km) {
      errs.km = "Bitte Kilometerstand angeben.";
    } else {
      const kmNum = Number(state.km);
      if (!Number.isInteger(kmNum) || kmNum < 0 || kmNum > 9_999_999) {
        errs.km = "Bitte gültige Kilometerzahl (0-9.999.999) eingeben.";
      }
    }

    // Replace entire error bag + mark submitted
    dispatch({ type: "SET_ERRORS", errors: errs });
    dispatch({ type: "SET_SUBMITTED", value: true });

    const ok = Object.keys(errs).length === 0;
    logDev("validateForm →", ok ? "OK" : errs);
    return ok;
  };

  const resetForm = () => {
    logDev("resetForm");
    dispatch({ type: "RESET_FORM" });
  };

  const value: ModelContextValue = {
    state,
    actions: {
      handleFieldChange,
      setErrorsPartial,
      validateForm, // acts as "handleSubmit" in caller
      resetForm,
      setRegistrationDate,
      setKm,
      // Einparkhilfe
      toggleParkAssist,
      clearParkAssist,
      // ✅ WeitereAusstattung
      toggleExtras,
      clearExtras,
      // ✅ Innenausstattung (Material)
      toggleInteriorMaterial,
      clearInteriorMaterials,
      // ✅ Innen-Extras
      toggleInteriorExtra,
      clearInteriorExtras,
    },
    brandOptions,
    modelOptions,
    isModelEnabled,
  };

  return (
    <ModelContext.Provider value={value}>{children}</ModelContext.Provider>
  );
}

export function useModelContext() {
  const ctx = useContext(ModelContext);
  if (!ctx)
    throw new Error("useModelContext must be used within <ModelFormProvider>");
  return ctx;
}
