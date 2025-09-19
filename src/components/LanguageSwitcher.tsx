"use client";

import { useRouter, usePathname } from "next/navigation";
import { SUPPORTED_LOCALES, SupportedLocale } from "@/lib/i18n";

export default function LanguageSwitcher() {
  const router = useRouter();
  const pathname = usePathname();

  const changeLanguage = (newLocale: SupportedLocale) => {
    const pathWithoutLocale = pathname.replace(/^\/[a-z]{2}/, "");
    const newPath = `/${newLocale}${pathWithoutLocale || "/"}`;
    localStorage.setItem("user-locale", newLocale);
    router.push(newPath);
  };

  return (
    <div>
      {SUPPORTED_LOCALES.map((lang) => (
        <button key={lang} onClick={() => changeLanguage(lang)}>
          {lang === "en" ? "🇬🇧 EN" : "🇩🇪 DE"}
        </button>
      ))}
    </div>
  );
}
