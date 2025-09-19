// src/components/ModelFormContainer/ModelFormContext/logic/brand.utils.ts

/** Convert user text ("Alfa Romeo", "Mercedes-Benz") → slug ("alfa-romeo", "mercedes-benz") */
export function toSlug(input: string): string {
  if (!input) return "";

  // Normalize all dash-like chars to ASCII hyphen:
  // hyphen, non-breaking hyphen, en/em/figure dash, minus sign, fullwidth, etc.
  const DASHES =
    /[\u2010\u2011\u2012\u2013\u2014\u2015\u2212\uFE58\uFE63\uFF0D]/g;

  // Map German letters before NFKD to preserve oe/ae/ue/ss
  const umlautMap: Record<string, string> = {
    ä: "ae",
    ö: "oe",
    ü: "ue",
    ß: "ss",
    Ä: "Ae",
    Ö: "Oe",
    Ü: "Ue",
  };

  let s = input.replace(/[äöüÄÖÜß]/g, (m) => umlautMap[m] || m);

  // Replace all dash-like chars with a normal hyphen
  s = s.replace(DASHES, "-");

  // Strip diacritics (Citroën → Citroen)
  s = s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "");

  // Normalize spaces (NBSP → space, collapse runs)
  s = s.replace(/\u00A0/g, " ").replace(/\s+/g, " ");

  // Lowercase + trim
  s = s.trim().toLowerCase();

  // Remove quotes/apostrophes
  s = s.replace(/['’‛‚“”„"]/g, "");

  // Collapse any sequence of hyphen/space/underscore → single hyphen
  s = s.replace(/[-_\s]+/g, "-");

  // Keep only a-z, 0-9, and hyphen
  s = s.replace(/[^a-z0-9-]/g, "");

  // Trim stray hyphens from ends
  s = s.replace(/^-+|-+$/g, "");

  return s;
}

/** Pretty label from slug: "alfa-romeo" → "Alfa Romeo" */
export function prettyFromSlug(slug: string): string {
  return slug
    .split("-")
    .filter(Boolean)
    .map((p) => p[0].toUpperCase() + p.slice(1))
    .join(" ");
}

/**
 * Normalize model names for matching across sources.
 * Examples:
 *  "C-Klasse" / "C Klasse" / "C-Klasse" → "cklasse"
 *  "X5 M" → "x5m"
 *  "E-Tron GT" → "etrongt"
 */
export function toModelKey(input: string): string {
  if (!input) return "";

  const DASHES =
    /[\u2010\u2011\u2012\u2013\u2014\u2015\u2212\uFE58\uFE63\uFF0D]/g;

  let s = input.replace(DASHES, "-");

  // Strip diacritics
  s = s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "");

  // Remove quotes
  s = s.replace(/['’‛‚“”„"]/g, "");

  // Lowercase
  s = s.toLowerCase();

  // Keep only a-z0-9 (drop spaces/dashes/underscores and punctuation)
  s = s.replace(/[^a-z0-9]/g, "");

  return s;
}
