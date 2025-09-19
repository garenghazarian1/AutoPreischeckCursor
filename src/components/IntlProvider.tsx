// "use client";

// import { usePathname } from "next/navigation";
// // import {  useRouter } from "next/navigation";

// import { useEffect, useState } from "react";
// import { NextIntlClientProvider } from "next-intl";
// import {
//   getMessages,
//   SUPPORTED_LOCALES,
//   DEFAULT_LOCALE,
//   SupportedLocale,
// } from "@/lib/i18n";
// import LangLoader from "@/components/langLoader/LangLoader";

// interface IntlProviderProps {
//   children: React.ReactNode;
// }

// export default function IntlProvider({ children }: IntlProviderProps) {
//   const pathname = usePathname();
//   // const router = useRouter();

//   const [locale, setLocale] = useState<SupportedLocale | null>(null);
//   const [messages, setMessages] = useState<Record<string, string> | null>(null);

//   useEffect(() => {
//     const pathLocale = pathname.split("/")[1];

//     if (SUPPORTED_LOCALES.includes(pathLocale as SupportedLocale)) {
//       setLocale(pathLocale as SupportedLocale);
//       setMessages(getMessages(pathLocale as SupportedLocale));
//       localStorage.setItem("user-locale", pathLocale);
//     } else {
//       const saved = localStorage.getItem("user-locale");
//       const browserLang = navigator.language.split("-")[0];
//       const fallbackLocale: SupportedLocale =
//         (saved as SupportedLocale) &&
//         SUPPORTED_LOCALES.includes(saved as SupportedLocale)
//           ? (saved as SupportedLocale)
//           : SUPPORTED_LOCALES.includes(browserLang as SupportedLocale)
//           ? (browserLang as SupportedLocale)
//           : DEFAULT_LOCALE;

//       setLocale(fallbackLocale);
//       setMessages(getMessages(fallbackLocale));
//       localStorage.setItem("user-locale", fallbackLocale);
//     }
//   }, [pathname]);

//   if (!locale || !messages) {
//     return <LangLoader />;
//   }

//   return (
//     <NextIntlClientProvider locale={locale} messages={messages}>
//       {children}
//     </NextIntlClientProvider>
//   );
// }
