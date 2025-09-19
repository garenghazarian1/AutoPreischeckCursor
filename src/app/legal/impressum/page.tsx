import { Metadata } from "next";
import ImpressumClient from "@/components/legal/ImpressumClient";

export const metadata: Metadata = {
  title: "Impressum | AutoPreisScheck.de",
  description: "Rechtliche Informationen gemäß §5 TMG",
  robots: "noindex, follow",
};

export default function ImpressumPage() {
  return <ImpressumClient />;
}
