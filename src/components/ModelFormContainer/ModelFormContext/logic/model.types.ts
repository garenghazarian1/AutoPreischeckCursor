// src/components/ModelFormContainer/ModelFormContext/logic/model.types.ts

export type TowHitch = string;

// Sliding door flag used by BodyDetailsInput
export type SlidingDoor = "" | "yes" | "no";

// Seats/doors stored as strings to match <select> values
export type Seats = "" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9";
export type Doors = "" | "2" | "3" | "4" | "5";

export type VehicleType =
  | "Cabrio/Roadster"
  | "Kleinwagen"
  | "Limousine"
  | "Van/Minibus"
  | "Geländewagen/ Pickup/SUV"
  | "Kombi"
  | "Sportwagen/ Coupé"
  | "Andere";

// For ArtZustandInput
export type Condition = "Beliebig" | "Neu" | "Gebraucht";

// power unit for LeistungInput
export type PowerUnit = "PS" | "kW";

// Antrieb/Getriebe enums
export type DriveType = "Beliebig" | "Allrad" | "Frontantrieb" | "Heckantrieb";
export type TransmissionType =
  | "Beliebig"
  | "Automatik"
  | "Halbautomatik"
  | "Schaltgetriebe";

// Einparkhilfe options (checkbox set)
export type ParkAssistOption =
  | "360°-Kamera"
  | "Ausparkassistent"
  | "Hinten"
  | "Kamera"
  | "Selbstlenkende Systeme"
  | "Vorne";

// Tempomat options (radio)
export type TempomatOption = "Beliebig" | "Tempomat" | "Abstandstempomat";

// Klimatisierung options (radio)
export type ClimateControl =
  | "Keine Klimaanlage oder -automatik"
  | "Klimaanlage oder -automatik"
  | "Klimaautomatik"
  | "2-Zonen-Klimaautomatik"
  | "3-Zonen-Klimaautomatik"
  | "4-Zonen-Klimaautomatik";

// HU mind. gültig (radio)
export type HuValidMin =
  | "Neu"
  | "3 Monate"
  | "6 Monate"
  | "9 Monate"
  | "12 Monate"
  | "18 Monate";

// Weitere Ausstattung (extras) options (checkbox set)
export type ExtraOption =
  | "Abgedunkelte Scheiben"
  | "ABS"
  | "Abstandswarner"
  | "Adaptives Fahrwerk"
  | "Adaptives Kurvenlicht"
  | "Allradantrieb"
  | "Allwetterreifen"
  | "Beheizbare Frontscheibe"
  | "Berganfahrassistent"
  | "Bi-Xenon Scheinwerfer"
  | "Blendfreies Fernlicht"
  | "Dachreling"
  | "Elektr. Heckklappe"
  | "Elektr. Wegfahrsperre"
  | "ESP"
  | "Faltdach"
  | "Fernlichtassistent"
  | "Geschwindigkeitsbegrenzungsanlage"
  | "Kurvenlicht"
  | "Laserlicht"
  | "LED-Scheinwerfer"
  | "LED-Tagfahrlicht"
  | "Leichtmetallfelgen"
  | "Lichtsensor"
  | "Luftfederung"
  | "Nachtsichtassistent"
  | "Nebelscheinwerfer"
  | "Notbremsassistent"
  | "Notrad"
  | "Pannenkit"
  | "Panoramadach"
  | "Regensensor"
  | "Reifendruckkontrolle"
  | "Reserverad"
  | "Scheinwerferreinigung"
  | "Schiebedach"
  | "Schlüssellose Zentralverriegelung (Keyless)"
  | "Servolenkung"
  | "Sommerreifen"
  | "Sportfahrwerk"
  | "Sportpaket"
  | "Spurhalteassistent"
  | "Stahlfelgen"
  | "Start/Stopp-Automatik"
  | "Tagfahrlicht"
  | "Totwinkelassistent"
  | "Traktionskontrolle"
  | "Verkehrszeichenerkennung"
  | "Winterreifen"
  | "Xenonscheinwerfer"
  | "Zentralverriegelung";

// Innen-Extras (Innenraum, Infotainment, Komfort) – multi-select
export type InteriorExtraOption =
  | "Alarmanlage"
  | "Ambiente-Beleuchtung"
  | "Android Auto"
  | "Apple CarPlay"
  | "Armlehne"
  | "Beheizbares Lenkrad"
  | "Behindertengerecht"
  | "Bluetooth"
  | "Bordcomputer"
  | "CD-Spieler"
  | "Elektr. Fensterheber"
  | "Elektr. Seitenspiegel"
  | "Elektr. Seitenspiegel anklappbar"
  | "Elektr. Sitzeinstellung"
  | "Elektr. Sitzeinstellung mit Memory-Funktion"
  | "Elektr. Sitzeinstellung, hinten"
  | "Freisprecheinrichtung"
  | "Gepäckraumabtrennung"
  | "Head-Up Display"
  | "Induktionsladen für Smartphones"
  | "Innenspiegel autom. abblendend"
  | "Isofix"
  | "Isofix Beifahrersitz"
  | "Lederlenkrad"
  | "Lordosenstütze"
  | "Massagesitze"
  | "Müdigkeitswarner"
  | "Multifunktionslenkrad"
  | "Musikstreaming integriert"
  | "Navigationssystem"
  | "Notrufsystem"
  | "Radio DAB"
  | "Raucherpaket"
  | "Rechtslenker anzeigen"
  | "Schaltwippen"
  | "Sitzbelüftung"
  | "Sitzheizung"
  | "Sitzheizung hinten"
  | "Skisack"
  | "Soundsystem"
  | "Sportsitze"
  | "Sprachsteuerung"
  | "Standheizung"
  | "Touchscreen"
  | "Tuner / Radio"
  | "TV"
  | "Umklappbarer Beifahrersitz"
  | "USB"
  | "Virtuelle Seitenspiegel"
  | "Volldigitales Kombiinstrument"
  | "Winterpaket"
  | "WLAN / Wifi Hotspot";

export type ModelField =
  | "brand"
  | "model"
  | "variant"
  | "registrationMonth"
  | "registrationYear"
  | "km"
  | "towHitch"
  | "vehicleType"
  | "seats"
  | "doors"
  | "slidingDoor"
  | "condition"
  | "fuelType"
  // Antrieb/Getriebe fields
  | "driveType"
  | "transmission"
  // LeistungInput fields
  | "powerUnit"
  | "powerMin"
  | "powerMax"
  // Exterieur fields
  | "exteriorColor"
  | "finishMatt"
  | "finishMetallic"
  // Tempomat field
  | "tempomat"
  | "climateControl"
  | "huValidMin";

// Note: parkAssist and extras are toggled via dedicated actions, not handleFieldChange.

/** UPDATED: required fields used by the "Search" validation */
export type RequiredModelField = "brand" | "model" | "registrationDate" | "km";

export type ModelErrorsKeys =
  | "brand"
  | "model"
  | "variant"
  | "registrationMonth"
  | "registrationYear"
  /** UPDATED: combined error key for the group container */
  | "registrationDate"
  | "km"
  | "towHitch"
  | "vehicleType"
  | "seats"
  | "doors"
  | "slidingDoor"
  | "condition"
  | "fuelType"
  // optional validations
  | "driveType"
  | "transmission"
  | "exteriorColor"
  | "finishMatt"
  | "finishMetallic"
  | "parkAssist"
  | "tempomat"
  | "climateControl"
  | "huValidMin"
  | "interiorMaterials"
  // NEW: extras (optional)
  | "extras"
  | "interiorExtras";

export type FuelType =
  | "Beliebig"
  | "Benzin"
  | "Diesel"
  | "Elektro"
  | "Ethanol (FFV, E85 etc.)"
  | "Hybrid (Diesel/Elektro)"
  | "Hybrid (Benzin/Elektro)"
  | "Wasserstoff"
  | "Autogas (LPG)"
  | "Erdgas (CNG)"
  | "Plug-in-Hybrid"
  | "Andere";

// Innenausstattung (Material)
export type InteriorMaterial =
  | "Alcantara"
  | "Kunstleder"
  | "Stoff"
  | "Teilleder"
  | "Velours"
  | "Vollleder"
  | "Andere";

export type ModelErrors = Partial<Record<ModelErrorsKeys, string>>;

export type ModelState = {
  brand: string;
  model: string;
  variant: string;
  registrationDate: { month: string; year: string };
  km: string;
  towHitch: TowHitch;
  vehicleType: "" | VehicleType;
  seats: Seats;
  doors: Doors;
  slidingDoor: SlidingDoor;
  condition: "" | Condition;
  fuelType: "" | FuelType;

  // Antrieb/Getriebe state
  driveType: "" | DriveType;
  transmission: "" | TransmissionType;

  // LeistungInput state
  powerUnit: "" | PowerUnit; // empty = default to "PS" in UI
  powerMin: string;
  powerMax: string;

  // Exterieur state
  exteriorColor: string; // free string label from COLORS array
  finishMatt: "" | "true" | "false";
  finishMetallic: "" | "true" | "false";

  // Innenausstattung (Material) — multi-select
  interiorMaterials: InteriorMaterial[];

  // Innen-Extras (multi-select) — NEW
  interiorExtras: InteriorExtraOption[];

  // Einparkhilfe (multi-select)
  parkAssist: ParkAssistOption[];

  // Tempomat (radio; store "" for Beliebig)
  tempomat: "" | Exclude<TempomatOption, "Beliebig">;

  // Klimatisierung (radio; store "" for Beliebig)
  climateControl: "" | ClimateControl;

  // HU mind. gültig (radio; store "" for Beliebig)
  huValidMin: "" | HuValidMin;

  // NEW: Weitere Ausstattung (multi-select)
  extras: ExtraOption[];

  // UPDATED: form error bag
  errors: ModelErrors;

  // UPDATED: becomes true after first "Search" click
  hasSubmitted: boolean;
};

export type BrandOption = { value: string; label: string };
export type ModelsByBrand = Record<string, string[]>;

export type ModelContextValue = {
  state: ModelState;
  actions: {
    handleFieldChange: (field: ModelField, value: string) => void;
    setErrorsPartial: (errors: ModelErrors) => void;
    validateForm: () => boolean;
    resetForm: () => void;
    setRegistrationDate: (month: string, year: string) => void;
    setKm: (value: string) => void;

    // Einparkhilfe actions
    toggleParkAssist: (opt: ParkAssistOption) => void;
    clearParkAssist: () => void;

    // NEW: Weitere Ausstattung actions
    toggleExtras: (opt: ExtraOption) => void;
    clearExtras: () => void;

    // Innenausstattung (multi-select)
    toggleInteriorMaterial: (opt: InteriorMaterial) => void;
    clearInteriorMaterials: () => void;

    // Innen-Extras (multi-select)
    toggleInteriorExtra: (opt: InteriorExtraOption) => void;
    clearInteriorExtras: () => void;
  };
  brandOptions: BrandOption[];
  modelOptions: string[];
  isModelEnabled: boolean;
  // min/max year intentionally removed earlier
};
