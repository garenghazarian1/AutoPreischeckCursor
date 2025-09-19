"use client";

import { ModelFormProvider } from "@/components/ModelFormContainer/ModelFormContext/ModelFormContext";
import ModelForm from "@/components/ModelFormContainer/ModelForm/ModelForm";
import { motion } from "framer-motion";
import styles from "./ModelFormContainer.module.css";

export default function ModelFormContainer() {
  return (
    <div className={styles.formWrapper}>
      <motion.div
        className={styles.underline}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.0, duration: 1.3 }}
      />

      <ModelFormProvider>
        <ModelForm />
      </ModelFormProvider>
    </div>
  );
}
