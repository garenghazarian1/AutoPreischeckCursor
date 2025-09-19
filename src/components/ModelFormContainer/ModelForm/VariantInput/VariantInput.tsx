"use client";

import * as React from "react";
import { motion } from "framer-motion";
import styles from "./VariantInput.module.css";
import { useModelContext } from "@/components/ModelFormContainer/ModelFormContext/ModelFormContext";

interface Props {
  animationDelay?: number;
}

export default function VariantInput({ animationDelay = 0.5 }: Props) {
  const { state, actions } = useModelContext();

  // NOTE: These will type-error until we add 'variant' + 'errors.variant' to the context types.
  // That's OK for this step; we'll fix types/reducer next.
  const variant: string = state?.variant ?? "";
  const errorMsg: string | undefined = state?.errors?.variant;

  const handleChange = (val: string) => {
    actions?.handleFieldChange?.("variant", val);
  };

  const clear = () => handleChange("");

  const onKeyDownClear: React.KeyboardEventHandler<HTMLSpanElement> = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      clear();
    }
  };

  return (
    <motion.div
      className={styles.inputGroup}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: animationDelay }}
    >
      <input
        type="text"
        value={variant}
        onChange={(e) => handleChange(e.target.value)}
        className={`${styles.input} ${errorMsg ? styles.inputError : ""}`}
        placeholder="Variante (optional, z. B. GTI, M3, AMG...)"
        autoComplete="off"
        aria-invalid={!!errorMsg || undefined}
        aria-describedby={errorMsg ? "variant-error" : undefined}
      />

      {variant && (
        <span
          className={styles.clearIcon}
          title="Variante löschen"
          aria-label="Variante löschen"
          role="button"
          tabIndex={0}
          onClick={clear}
          onKeyDown={onKeyDownClear}
        >
          {"\u274C\uFE0E"}
        </span>
      )}

      {errorMsg && (
        <span id="variant-error" className={styles.errorText} role="alert">
          {errorMsg}
        </span>
      )}
    </motion.div>
  );
}
