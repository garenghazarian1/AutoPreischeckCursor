import { Metadata } from "next";
import DatenschutzClient from "@/components/legal/DatenschutzClient";

export const metadata: Metadata = {
  title: "Datenschutzerklärung | autopreisscheck.de",
  description: "Datenschutzinformationen gemäß DSGVO für autopreisscheck.de",
  robots: "noindex, follow",
};

export default function PrivacyPolicyPage() {
  return <DatenschutzClient />;
}
