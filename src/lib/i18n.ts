import en from "@/../public/locales/en.json";
import de from "@/../public/locales/de.json";

// Supported locales
export const SUPPORTED_LOCALES = ["en", "de"] as const;
export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number];

// Default locale
export const DEFAULT_LOCALE: SupportedLocale = "de";

// Translation type
export type Messages = {
  titleSection: {
    title: string;
    subtitle: string;
  };
  // 🔧 Add more keys here if your JSON grows
};

// Typed MESSAGES object
const MESSAGES: Record<SupportedLocale, Messages> = {
  en,
  de,
};

// Getter with fallback
export function getMessages(locale: string): Messages {
  return MESSAGES[locale as SupportedLocale] || MESSAGES[DEFAULT_LOCALE];
}
