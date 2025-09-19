export interface ModelEstimate {
  _id?: string;
  brand: string;
  model: string;
  year: number;
  km: number;

  // prices
  priceLow: number | null;
  priceMarket: number | null;
  priceHigh: number | null;

  listingsAnalyzed: number; // keep 0 for now
  source?: "ai" | "scraper";
  variant?: string;
  // optional: Klimatisierung (radio)
  climateControl?:
    | "Keine Klimaanlage oder -automatik"
    | "Klimaanlage oder -automatik"
    | "Klimaautomatik"
    | "2-Zonen-Klimaautomatik"
    | "3-Zonen-Klimaautomatik"
    | "4-Zonen-Klimaautomatik";
  interiorMaterials?: (
    | "Alcantara"
    | "Kunstleder"
    | "Stoff"
    | "Teilleder"
    | "Velours"
    | "Vollleder"
    | "Andere"
  )[];

  // Store only a concrete choice; omit/undefined when "Beliebig".
  huValidMin?:
    | "Neu"
    | "3 Monate"
    | "6 Monate"
    | "9 Monate"
    | "12 Monate"
    | "18 Monate";

  // ✅ NEW: Innen-Extras — multi-select
  interiorExtras?: (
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
    | "WLAN / Wifi Hotspot"
  )[];

  createdAt: Date;

  // cache helpers
  cacheKey: string;
  kmBucket: string;
  powerBucket: string; // e.g., "110-129" | "UNK"

  // normalized high-impact attributes (stored for analytics)
  fuelType?: string; // "BENZIN" | "DIESEL" | "HYBRID" | "PHEV" | "ELEKTRO" | "LPG/CNG"
  transmission?: string; // "AUTOMATIK" | "MANUELL"
  driveType?: string; // "FWD" | "RWD" | "AWD"
  vehicleType?: string; // e.g., "SUV", "KOMBI", "LIMOUSINE"
}
