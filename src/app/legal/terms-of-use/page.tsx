import { Metadata } from "next";
import TermsOfUseClient from "@/components/legal/TermsOfUseClient";

export const metadata: Metadata = {
  title: "Nutzungsbedingungen | autopreisscheck.de",
  description:
    "Nutzungsbedingungen und rechtliche Hinweise für autopreisscheck.de",
  robots: "noindex, follow",
};

export default function TermsOfUsePage() {
  return <TermsOfUseClient />;
}
