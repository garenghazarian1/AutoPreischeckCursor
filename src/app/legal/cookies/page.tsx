import { Metadata } from "next";
import CookieNoticePage from "@/components/legal/CookieNoticePage";

export const metadata: Metadata = {
  title: "Cookie-Hinweis | AutoPreisScheck.de",
  description:
    "Informationen über die Verwendung von Cookies auf dieser Website.",
  robots: "noindex, follow",
};

export default function CookiesPage() {
  return <CookieNoticePage />;
}
