// src/components/ModelFormContainer/ModelForm/VehicleTypeInput/VehicleTypeInput.tsx
"use client";

import { motion } from "framer-motion";
import styles from "./VehicleTypeInput.module.css";
import { useModelContext } from "@/components/ModelFormContainer/ModelFormContext/ModelFormContext";
import type { VehicleType } from "@/components/ModelFormContainer/ModelFormContext/logic/model.types";
import type { ReactNode } from "react";

// icons...
import Cabrio from "@/components/icons/Cabrio";
import Kleinwagen from "@/components/icons/Kleinwagen";
import Limousine from "@/components/icons/Limousine";
import Van from "@/components/icons/Van";
import Gelaendewagen from "@/components/icons/Geländewagen";
import Kombi from "@/components/icons/Kombi";
import Sportwagen from "@/components/icons/Sportwagen";
import Andere from "@/components/icons/Andere";

interface VehicleTypeInputProps {
  animationDelay?: number;
}

const slug = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase();

const OPTIONS: ReadonlyArray<{ label: VehicleType; icon: ReactNode }> = [
  { label: "Cabrio/Roadster", icon: <Cabrio /> },
  { label: "Kleinwagen", icon: <Kleinwagen /> },
  { label: "Limousine", icon: <Limousine /> },
  { label: "Van/Minibus", icon: <Van /> },
  { label: "Geländewagen/ Pickup/SUV", icon: <Gelaendewagen /> },
  { label: "Kombi", icon: <Kombi /> },
  { label: "Sportwagen/ Coupé", icon: <Sportwagen /> },
  { label: "Andere", icon: <Andere /> },
];

export default function VehicleTypeInput({
  animationDelay = 1.0,
}: VehicleTypeInputProps) {
  const { state, actions } = useModelContext();
  const selected = state.vehicleType;

  const setSelected = (value: VehicleType | "") =>
    actions.handleFieldChange("vehicleType", value);

  return (
    <motion.div
      className={styles.inputGroup}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: animationDelay }}
    >
      <div
        className={styles.radioWrapper}
        role="radiogroup"
        aria-label="Fahrzeugtyp"
      >
        {OPTIONS.map(({ label, icon }) => {
          const id = `vehicle-type-${slug(label)}`;
          const isSelected = selected === label;

          return (
            <label
              key={label}
              htmlFor={id}
              className={`${styles.radioLabel} ${
                isSelected ? styles.selected : ""
              }`}
            >
              <input
                id={id}
                type="radio"
                name="vehicleType"
                value={label}
                checked={isSelected}
                onChange={() => setSelected(label)}
                aria-checked={isSelected}
              />
              {isSelected && (
                <motion.div
                  layoutId="radio-bg"
                  className={styles.selectedBg}
                  transition={{ type: "spring", stiffness: 300, damping: 25 }}
                  aria-hidden="true"
                />
              )}
              <div className={styles.iconContainer}>{icon}</div>
              <span className={styles.labelText}>{label}</span>
            </label>
          );
        })}

        {selected && (
          <button
            type="button"
            className={styles.clearIcon}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => setSelected("")}
            aria-label="Fahrzeugtyp zurücksetzen"
            title="Zurücksetzen"
          >
            {"\u274C\uFE0E"}
          </button>
        )}
      </div>
    </motion.div>
  );
}
