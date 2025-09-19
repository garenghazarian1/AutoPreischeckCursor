// app/layout.tsx
import "./globals.css";
import Footer from "@/components/footer/Footer";
// import IntlProvider from "@/components/IntlProvider";
import CookieConsentBanner from "@/components/cookie/CookieConsentBanner";
import InstallPrompt from "@/components/pwa/InstallPrompt";
import SWRegister from "@/components/sw-register/sw-register";
import { Analytics } from "@vercel/analytics/next";
import StructuredData from "@/components/Seo/StructuredData"; // ← added

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="de">
      <head>
        <link rel="icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-icon.png" />
        <link rel="manifest" href="/site.webmanifest" />
        <link rel="mask-icon" href="/icon0.svg" color="#053554" />

        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#ffffff" />
        <meta charSet="UTF-8" />

        <title>
          autopreisscheck.de - Der Preisvergleich für Gebrauchtwagen
        </title>
        <meta
          name="description"
          content="Kostenloser Autowert-Rechner für Gebrauchtwagen in Deutschland. Schnelle Einschätzung über HSN/TSN oder Modell."
        />
        <meta
          name="keywords"
          content="Auto Preis, Gebrauchtwagen, HSN TSN, Fahrzeugwert, Autobewertung kostenlos, Autowert online"
        />
        <meta name="author" content="Garen Ghazarian" />

        {/* Open Graph for social sharing */}
        <meta property="og:title" content="autopreisscheck.de" />
        <meta
          property="og:description"
          content="Kostenloser Preisvergleich für Gebrauchtwagen in Deutschland."
        />
        <meta property="og:image" content="/images/social-preview.png" />
        <meta property="og:url" content="https://autopreisscheck.de/" />
        <meta property="og:type" content="website" />

        {/* Twitter Card meta */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="autopreisscheck.de" />
        <meta
          name="twitter:description"
          content="Autowert kostenlos schätzen lassen - schnell & einfach."
        />
        <meta name="twitter:image" content="/images/social-preview.png" />

        {/* Structured data (WebSite + Organization) */}
        <StructuredData />
      </head>
      <body>
        {children}
        <Analytics />
        <Footer />
        <CookieConsentBanner />
        <SWRegister />
        <InstallPrompt />
      </body>
    </html>
  );
}
