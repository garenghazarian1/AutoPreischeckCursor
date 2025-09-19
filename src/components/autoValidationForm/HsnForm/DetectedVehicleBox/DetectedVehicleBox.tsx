"use client";
import { motion } from "framer-motion";
import styles from "./DetectedVehicleBox.module.css";

import type { CombinedVehicleInfo } from "@/components/autoValidationForm/HsnContext/logic/types";

import {
  Car,
  BadgeCheck,
  Hash,
  Type,
  Factory,
  CalendarDays,
  Truck,
  Fuel,
  Gauge,
  SquareKanban,
  Settings,
  LoaderPinwheel,
  Users,
  Scale,
} from "lucide-react";

interface Props {
  detectedVehicle: CombinedVehicleInfo;
  delay?: number;
}

export default function DetectedVehicleBox({
  detectedVehicle,
  delay = 1.1,
}: Props) {
  return (
    <motion.div
      className={styles.detectedBox}
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay, duration: 0.4, ease: "easeOut" }}
    >
      <p className={styles.title}>
        <strong>Erkanntes Fahrzeug</strong>
      </p>

      <p className={styles.mainField}>
        <Car size={14} /> Marke: {detectedVehicle.brand}
      </p>
      <p className={styles.mainField}>
        <BadgeCheck size={14} /> Modell: {detectedVehicle.model}
      </p>
      <p className={styles.infoField}>
        <Hash size={14} /> HSN: {detectedVehicle.hsn}
      </p>
      <p className={styles.infoField}>
        <Type size={14} /> TSN: {detectedVehicle.tsn}
      </p>

      {typeof detectedVehicle.count === "number" && (
        <p className={styles.infoField}>
          <LoaderPinwheel size={14} /> Anzahl zugelassener Fahrzeuge:{" "}
          {detectedVehicle.count.toLocaleString("de-DE")}
        </p>
      )}

      <div className={styles.techDetails}>
        <p className={styles.infoField}>
          <Factory size={14} /> Hersteller:{" "}
          {detectedVehicle.manufacturer || "—"}
        </p>
        <p className={styles.infoField}>
          <CalendarDays size={14} /> TSN-Datum:{" "}
          {detectedVehicle.tsnAssignmentDate || "—"}
        </p>
        <p className={styles.infoField}>
          <Truck size={14} /> Fahrzeugklasse:{" "}
          {detectedVehicle.vehicleClass || "—"}
        </p>
        <p className={styles.infoField}>
          <Fuel size={14} /> Kraftstoff: {detectedVehicle.fuelCode || "—"}
        </p>
        <p className={styles.infoField}>
          <Gauge size={14} /> Leistung:{" "}
          {typeof detectedVehicle.powerKw === "number"
            ? `${detectedVehicle.powerKw.toLocaleString("de-DE")} kW` +
              (typeof detectedVehicle.powerPs === "number"
                ? ` (${detectedVehicle.powerPs.toLocaleString("de-DE")} PS)`
                : "")
            : "—"}
        </p>
        <p className={styles.infoField}>
          <Settings size={14} /> Hubraum:{" "}
          {typeof detectedVehicle.engineCc === "number"
            ? `${detectedVehicle.engineCc.toLocaleString("de-DE")} ccm`
            : "—"}
        </p>
        <p className={styles.infoField}>
          <SquareKanban size={14} /> Achsen: {detectedVehicle.axles ?? "—"}
        </p>
        <p className={styles.infoField}>
          <Truck size={14} /> Angetriebene Achsen:{" "}
          {detectedVehicle.drivenAxles ?? "—"}
        </p>
        <p className={styles.infoField}>
          <Users size={14} /> Sitze: {detectedVehicle.seats ?? "—"}
        </p>
        <p className={styles.infoField}>
          <Scale size={14} /> Gesamtgewicht:{" "}
          {typeof detectedVehicle.maxWeight === "number"
            ? `${detectedVehicle.maxWeight.toLocaleString("de-DE")} kg`
            : "—"}
        </p>
      </div>
    </motion.div>
  );
}
