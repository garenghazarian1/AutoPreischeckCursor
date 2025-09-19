import type { HSNState, HSNAction } from "./types";

// --- Initial state (clean, single source of truth for HSN context) ---
export const initialHSNState: HSNState = {
  hsn: "",
  tsn: "",
  kmHSN: "",
  modelYear: "",
  variant: "", // ✅ NEW
  registrationDateParts: { day: "", month: "", year: "" },
  minYear: null,
  detectedVehicle: null,
  errors: {
    hsn: false,
    tsn: false,
    km: false,
    modelYear: false,
    variant: false,
  }, // ✅ NEW
  hsnNotification: "",
  response: "",
  loading: false,
  showResultModal: false,
};

// --- Reducer handles all valid actions for HSN context state ---
export function hsnReducer(state: HSNState, action: HSNAction): HSNState {
  switch (action.type) {
    case "UPDATE_FIELD":
      // Updatable fields include: hsn, tsn, kmHSN, modelYear, variant
      return { ...state, [action.field]: action.value };

    case "UPDATE_REGISTRATION_PART":
      // Update day/month/year inside registrationDateParts
      return {
        ...state,
        registrationDateParts: {
          ...state.registrationDateParts,
          [action.part]: action.value,
        },
      };

    case "SET_ERRORS":
      return { ...state, errors: action.errors };

    case "SET_ERRORS_PARTIAL":
      return { ...state, errors: { ...state.errors, ...action.errors } };

    case "SET_NOTIFICATION":
      return { ...state, hsnNotification: action.message };

    case "SET_RESPONSE":
      return { ...state, response: action.value };

    case "SET_LOADING":
      return { ...state, loading: action.value };

    case "SET_DETECTED_VEHICLE":
      return { ...state, detectedVehicle: action.vehicle };

    case "SET_MIN_YEAR":
      return { ...state, minYear: action.year };

    case "SET_RESULT_MODAL":
      return { ...state, showResultModal: action.value };

    case "RESET_FORM":
      return { ...initialHSNState };

    default:
      return state;
  }
}
