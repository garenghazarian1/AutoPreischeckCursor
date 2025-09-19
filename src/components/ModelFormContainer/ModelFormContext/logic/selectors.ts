// src/components/ModelFormContainer/ModelFormContext/logic/selectors.ts
import type { BrandOption } from "@/components/ModelFormContainer/ModelFormContext/logic/model.types";
import { prettyFromSlug } from "./brand.utils";

/** Build UI-ready options from brand slugs. Pure, testable. */
export function makeBrandOptions(brandSlugs: string[]): BrandOption[] {
  return brandSlugs
    .slice()
    .sort((a, b) => a.localeCompare(b))
    .map((slug) => ({ value: slug, label: prettyFromSlug(slug) }));
}
