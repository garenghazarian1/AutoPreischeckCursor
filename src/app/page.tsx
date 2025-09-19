"use client";

import MainTitle from "@/components/mainTitle/MainTitle";
// import { useTranslations } from "next-intl";
import styles from "./HomePage.module.css";
import AutoValueForm from "@/components/autoValidationForm/AutoValueForm";
import { HSNProvider } from "@/components/autoValidationForm/HsnContext/HSNContext";
import ModelFormContainer from "@/components/ModelFormContainer/ModelFormContainer";
import InfoTooltip from "@/components/autoValidationForm/infoTooltip/InfoTooltip";

export default function HomePage() {
  // const t = useTranslations();
  return (
    <>
      <main className={styles.container}>
        <section className={styles.titleContainer}>
          <MainTitle />
        </section>
        <InfoTooltip />
        <section className={styles.contentContainer}>
          <HSNProvider>
            <AutoValueForm />
          </HSNProvider>
          <ModelFormContainer />
        </section>
      </main>
    </>
  );
}
