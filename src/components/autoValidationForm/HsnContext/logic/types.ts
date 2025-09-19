// Basic info for vehicle from HSN/TSN mapping (minimal)
export type VehicleInfo = {
  hsn: string;
  tsn: string;
  brand: string;
  model: string;
  count: number;
};

// Extended technical data for vehicle (detailed KBA mapping)
export type CarDataInfo = {
  hsn: string;
  tsn: string;
  manufacturer: string;
  brand: string;
  model: string;
  tsnAssignmentDate: string;
  vehicleClass: string;
  bodyCode: string;
  fuelCode: string;
  powerKw: number;
  powerPs: number;
  engineCc: number;
  axles: number;
  drivenAxles: number;
  seats: number;
  maxWeight: number;
};

// Merged vehicle info (all info you might display or send)
export type CombinedVehicleInfo = VehicleInfo &
  Partial<Omit<CarDataInfo, "hsn" | "tsn" | "brand" | "model">>;

// Registration date split for dropdowns/selects
export type RegistrationDateParts = {
  day: string;
  month: string;
  year: string;
};

// Validation error flags per field
export type HSNErrors = {
  hsn: boolean;
  tsn: boolean;
  km: boolean; // corresponds to kmHSN
  modelYear: boolean;
  variant: boolean; // ✅ NEW
};

// HSN input fields handled by logic
export type HSNField =
  | "hsn"
  | "tsn"
  | "kmHSN"
  | "registrationDay"
  | "registrationMonth"
  | "registrationYear"
  | "modelYear"
  | "variant"; // ✅ NEW

// Only these can be changed via the reducer UPDATE_FIELD
export type UpdatableHSNField =
  | "hsn"
  | "tsn"
  | "kmHSN"
  | "modelYear"
  | "variant"; // ✅ NEW

// Unified field change handler signature
export type HSNFieldChangeHandler = (field: HSNField, value: string) => void;

// Shape of all relevant form state (context/global)
export interface HSNState {
  hsn: string;
  tsn: string;
  kmHSN: string;
  modelYear: string;
  variant: string; // ✅ NEW
  registrationDateParts: RegistrationDateParts;
  minYear: number | null;
  detectedVehicle: CombinedVehicleInfo | null;
  errors: HSNErrors;
  hsnNotification: string;
  response: string;
  loading: boolean;
  showResultModal: boolean;
}

// All possible actions for context reducer
export type HSNAction =
  | {
      type: "UPDATE_FIELD";
      field: UpdatableHSNField;
      value: string;
    }
  | {
      type: "UPDATE_REGISTRATION_PART";
      part: "day" | "month" | "year";
      value: string;
    }
  | { type: "SET_ERRORS"; errors: HSNErrors }
  | { type: "SET_ERRORS_PARTIAL"; errors: Partial<HSNErrors> }
  | { type: "SET_NOTIFICATION"; message: string }
  | { type: "SET_RESPONSE"; value: string }
  | { type: "SET_LOADING"; value: boolean }
  | { type: "SET_DETECTED_VEHICLE"; vehicle: CombinedVehicleInfo | null }
  | { type: "SET_MIN_YEAR"; year: number | null }
  | { type: "SET_RESULT_MODAL"; value: boolean }
  | { type: "RESET_FORM" };
