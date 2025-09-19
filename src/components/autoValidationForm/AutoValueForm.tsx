// components/autoValidationForm/AutoValueFormOrganized/AutoValueFormOrganized.tsx

"use client";

import styles from "./AutoValueFormOrganized.module.css";
import HsnForm from "@/components/autoValidationForm/HsnForm/HsnForm";
import FancyLoader from "../fancyLoader/FancyLoader";
import ResultBoxModal from "@/components/autoValidationForm/resultBoxModal/ResultBoxModal";
import { useHSNContext } from "@/components/autoValidationForm/HsnContext/HSNContext";
import { useRef, useEffect } from "react";
// import UsageWidget from "@/components/UsageWidget/UsageWidget";
import LiveUsageBillboard from "@/components/UsageWidget/LiveUsageBillboard";
import LiveUsageAllTimeBillboard from "@/components/UsageWidget/LiveUsageAllTimeBillboard";

export default function AutoValueForm() {
  const { state } = useHSNContext();
  const hsnFormRef = useRef<HTMLDivElement | null>(null);

  // Scroll smoothly to HSN form when a vehicle is detected
  useEffect(() => {
    if (state.detectedVehicle && hsnFormRef.current) {
      hsnFormRef.current.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [state.detectedVehicle]);

  return (
    <div className={styles.formWrapper}>
      {/* === HSN FORM === */}
      <div ref={hsnFormRef}>
        <HsnForm />
        {/* <UsageWidget /> */}
        <LiveUsageBillboard />
        <LiveUsageAllTimeBillboard />
      </div>

      {state.loading && <FancyLoader />}

      {state.showResultModal && <ResultBoxModal />}
    </div>
  );
}
