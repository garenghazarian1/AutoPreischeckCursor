// src/components/ModelFormContainer/ModelFormContext/logic/reducer.ts
"use client";

import type {
  ModelState,
  ModelErrors,
  ModelField,
  ParkAssistOption,
  ExtraOption,
  InteriorExtraOption,
} from "./model.types";
import type { InteriorMaterial } from "./model.types";

/**
 * All reducer actions.
 * - UPDATE_FIELD: single-field updates coming from inputs
 * - SET_ERRORS: replace the whole error bag                      ✅ NEW
 * - SET_ERRORS_PARTIAL: merge-in validation errors
 * - SET_SUBMITTED: mark first submit click / toggle              ✅ NEW
 * - SET_REGISTRATION_DATE: convenience setter for month+year at once
 * - RESET_FORM: restore initial state
 * - TOGGLE_PARK_ASSIST: add/remove a park assist option
 * - CLEAR_PARK_ASSIST: clear all park assist options
 * - TOGGLE_EXTRAS: add/remove an extra option
 * - CLEAR_EXTRAS: clear all extra options
 */
export type ModelAction =
  | { type: "UPDATE_FIELD"; field: ModelField; value: string }
  | { type: "SET_ERRORS"; errors: ModelErrors } // ✅ NEW
  | { type: "SET_ERRORS_PARTIAL"; errors: ModelErrors }
  | { type: "SET_SUBMITTED"; value: boolean } // ✅ NEW
  | { type: "SET_REGISTRATION_DATE"; month: string; year: string }
  | { type: "RESET_FORM" }
  | { type: "TOGGLE_PARK_ASSIST"; option: ParkAssistOption }
  | { type: "CLEAR_PARK_ASSIST" }
  // ✅ NEW:
  | { type: "TOGGLE_EXTRAS"; option: ExtraOption }
  | { type: "TOGGLE_INTERIOR_MATERIAL"; option: InteriorMaterial }
  | { type: "CLEAR_INTERIOR_MATERIALS" }
  | { type: "CLEAR_EXTRAS" }
  | { type: "TOGGLE_INTERIOR_EXTRA"; option: InteriorExtraOption }
  | { type: "CLEAR_INTERIOR_EXTRAS" };

/** Initial shape of the form state */
export const initialModelState: ModelState = {
  brand: "",
  model: "",
  variant: "",
  km: "",
  registrationDate: { month: "", year: "" },
  towHitch: "",
  vehicleType: "",
  // Body details defaults
  seats: "",
  doors: "",
  slidingDoor: "",
  // condition / fuelType defaults
  condition: "",
  fuelType: "",
  // Leistung defaults
  powerUnit: "", // empty = UI will treat as "PS"
  powerMin: "",
  powerMax: "",
  // Antrieb/Getriebe defaults
  driveType: "",
  transmission: "",
  // Exterieur defaults
  exteriorColor: "",
  finishMatt: "", // ("" | "true" | "false")
  finishMetallic: "", // ("" | "true" | "false")
  // Einparkhilfe defaults
  // Innenausstattung defaults (multi-select)
  interiorMaterials: [],
  interiorExtras: [],
  parkAssist: [],
  // Tempomat default ("" means Beliebig)
  tempomat: "",
  // ✅ Extras defaults
  // Klimatisierung ("" means Beliebig)
  climateControl: "",
  // HU mind. gültig ("" means Beliebig)
  huValidMin: "",
  extras: [],
  errors: {},
  // ✅ Show validation only after first Search click
  hasSubmitted: false,
};

export function modelReducer(
  state: ModelState,
  action: ModelAction
): ModelState {
  switch (action.type) {
    case "UPDATE_FIELD": {
      // Changing the brand clears model (since model list depends on brand)
      if (action.field === "brand") {
        return {
          ...state,
          brand: action.value,
          model: "",
          errors: { ...state.errors, brand: undefined, model: undefined },
        };
      }

      if (action.field === "model") {
        return {
          ...state,
          model: action.value,
          errors: { ...state.errors, model: undefined },
        };
      }

      if (action.field === "variant") {
        return {
          ...state,
          variant: action.value,
          errors: { ...state.errors, variant: undefined },
        };
      }

      // Registration date (split month/year)
      if (action.field === "registrationMonth") {
        return {
          ...state,
          registrationDate: { ...state.registrationDate, month: action.value },
          errors: {
            ...state.errors,
            registrationMonth: undefined,
            registrationDate: undefined, // ✅ clear combined error
          },
        };
      }

      if (action.field === "registrationYear") {
        return {
          ...state,
          registrationDate: { ...state.registrationDate, year: action.value },
          errors: {
            ...state.errors,
            registrationYear: undefined,
            registrationDate: undefined, // ✅ clear combined error
          },
        };
      }

      // KM (sanitization is handled in the context before dispatch)
      if (action.field === "km") {
        return {
          ...state,
          km: action.value,
          errors: { ...state.errors, km: undefined },
        };
      }

      // Extra attributes
      if (action.field === "towHitch") {
        return {
          ...state,
          towHitch: action.value,
          errors: { ...state.errors, towHitch: undefined },
        };
      }

      if (action.field === "vehicleType") {
        return {
          ...state,
          vehicleType: action.value as ModelState["vehicleType"],
          errors: { ...state.errors, vehicleType: undefined },
        };
      }

      // fuelType
      if (action.field === "fuelType") {
        return {
          ...state,
          fuelType: action.value as ModelState["fuelType"],
          errors: { ...state.errors, fuelType: undefined },
        };
      }

      // Body details
      if (action.field === "seats") {
        return {
          ...state,
          seats: action.value as ModelState["seats"],
          errors: { ...state.errors, seats: undefined },
        };
      }

      if (action.field === "doors") {
        return {
          ...state,
          doors: action.value as ModelState["doors"],
          errors: { ...state.errors, doors: undefined },
        };
      }

      if (action.field === "slidingDoor") {
        return {
          ...state,
          slidingDoor: action.value as ModelState["slidingDoor"],
          errors: { ...state.errors, slidingDoor: undefined },
        };
      }

      // condition
      if (action.field === "condition") {
        return {
          ...state,
          condition: action.value as ModelState["condition"],
          errors: { ...state.errors, condition: undefined },
        };
      }

      // Leistung fields
      if (action.field === "powerUnit") {
        return {
          ...state,
          powerUnit: action.value as ModelState["powerUnit"],
          errors: { ...state.errors },
        };
      }

      if (action.field === "powerMin") {
        return {
          ...state,
          powerMin: action.value,
          errors: { ...state.errors },
        };
      }

      if (action.field === "powerMax") {
        return {
          ...state,
          powerMax: action.value,
          errors: { ...state.errors },
        };
      }

      // Antrieb/Getriebe fields
      if (action.field === "driveType") {
        return {
          ...state,
          driveType: action.value as ModelState["driveType"],
          errors: { ...state.errors, driveType: undefined },
        };
      }

      if (action.field === "transmission") {
        return {
          ...state,
          transmission: action.value as ModelState["transmission"],
          errors: { ...state.errors, transmission: undefined },
        };
      }

      // Exterieur fields
      if (action.field === "exteriorColor") {
        return {
          ...state,
          exteriorColor: action.value,
          errors: { ...state.errors, exteriorColor: undefined },
        };
      }

      if (action.field === "finishMatt") {
        return {
          ...state,
          finishMatt: action.value as ModelState["finishMatt"],
          errors: { ...state.errors, finishMatt: undefined },
        };
      }

      if (action.field === "finishMetallic") {
        return {
          ...state,
          finishMetallic: action.value as ModelState["finishMetallic"],
          errors: { ...state.errors, finishMetallic: undefined },
        };
      }

      // Tempomat field ("Beliebig" -> "")
      if (action.field === "tempomat") {
        const v = action.value === "Beliebig" ? "" : action.value;
        return {
          ...state,
          tempomat: v as ModelState["tempomat"],
          errors: { ...state.errors, tempomat: undefined },
        };
      }

      // Klimatisierung ("Beliebig" -> "")
      if (action.field === "climateControl") {
        const v = action.value === "Beliebig" ? "" : action.value;
        return {
          ...state,
          climateControl: v as ModelState["climateControl"],
          errors: { ...state.errors, climateControl: undefined },
        };
      }

      // HU mind. gültig ("Beliebig" -> "")
      if (action.field === "huValidMin") {
        const v = action.value === "Beliebig" ? "" : action.value;
        return {
          ...state,
          huValidMin: v as ModelState["huValidMin"],
          // add an errors.huValidMin key only if you added it to ModelErrorsKeys
          errors: { ...state.errors, huValidMin: undefined },
        };
      }

      return state;
    }

    // Einparkhilfe handlers
    case "TOGGLE_PARK_ASSIST": {
      const exists = state.parkAssist.includes(action.option);
      const next = exists
        ? state.parkAssist.filter((o) => o !== action.option)
        : [...state.parkAssist, action.option];
      return {
        ...state,
        parkAssist: next,
        errors: { ...state.errors, parkAssist: undefined },
      };
    }

    case "CLEAR_PARK_ASSIST": {
      if (state.parkAssist.length === 0) return state;
      return {
        ...state,
        parkAssist: [],
        errors: { ...state.errors, parkAssist: undefined },
      };
    }

    // ✅ Extras handlers
    case "TOGGLE_EXTRAS": {
      const exists = state.extras.includes(action.option);
      const next = exists
        ? state.extras.filter((o) => o !== action.option)
        : [...state.extras, action.option];
      return {
        ...state,
        extras: next,
        errors: { ...state.errors, extras: undefined },
      };
    }

    case "CLEAR_EXTRAS": {
      if (state.extras.length === 0) return state;
      return {
        ...state,
        extras: [],
        errors: { ...state.errors, extras: undefined },
      };
    }

    // ✅ Innen-Extras handlers
    case "TOGGLE_INTERIOR_EXTRA": {
      const exists = state.interiorExtras.includes(action.option);
      const next = exists
        ? state.interiorExtras.filter((o) => o !== action.option)
        : [...state.interiorExtras, action.option];
      return {
        ...state,
        interiorExtras: next,
        // If you added `interiorExtras` to ModelErrorsKeys in types:
        errors: { ...state.errors, interiorExtras: undefined },
      };
    }

    case "CLEAR_INTERIOR_EXTRAS": {
      if (state.interiorExtras.length === 0) return state;
      return {
        ...state,
        interiorExtras: [],
        // If you added `interiorExtras` to ModelErrorsKeys in types:
        errors: { ...state.errors, interiorExtras: undefined },
      };
    }

    // ✅ Innenausstattung (multi-select) handlers
    case "TOGGLE_INTERIOR_MATERIAL": {
      const exists = state.interiorMaterials.includes(action.option);
      const next = exists
        ? state.interiorMaterials.filter((o) => o !== action.option)
        : [...state.interiorMaterials, action.option];
      return {
        ...state,
        interiorMaterials: next,
        errors: { ...state.errors, interiorMaterials: undefined },
      };
    }

    case "CLEAR_INTERIOR_MATERIALS": {
      if (state.interiorMaterials.length === 0) return state;
      return {
        ...state,
        interiorMaterials: [],
        errors: { ...state.errors, interiorMaterials: undefined },
      };
    }

    case "SET_REGISTRATION_DATE": {
      // Convenience: set both month & year in one go (used by clear button too)
      return {
        ...state,
        registrationDate: { month: action.month, year: action.year },
        errors: {
          ...state.errors,
          registrationMonth: undefined,
          registrationYear: undefined,
          registrationDate: undefined, // ✅ clear combined error too
        },
      };
    }

    case "SET_ERRORS": // ✅ replace entire error bag
      return { ...state, errors: action.errors };

    case "SET_ERRORS_PARTIAL":
      // Merge-in validation errors (non-destructive)
      return { ...state, errors: { ...state.errors, ...action.errors } };

    case "SET_SUBMITTED": // ✅ flip submitted flag
      return { ...state, hasSubmitted: action.value };

    case "RESET_FORM":
      // Hard reset to initial
      return { ...initialModelState };

    default:
      return state;
  }
}
