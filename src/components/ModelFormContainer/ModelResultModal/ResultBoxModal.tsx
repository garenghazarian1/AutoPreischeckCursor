"use client";
import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import styles from "./ResultBoxModal.module.css";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

type ModalMeta = {
  year?: number;
  usedModel?: string;
  usedEndpoint?: "chat" | "responses";
};

type Props = {
  open: boolean;
  content: string;
  onClose: () => void;
  meta?: ModalMeta; // optional and ignored
};

export default function ResultBoxModal({ open, content, onClose }: Props) {
  const boxRef = useRef<HTMLDivElement>(null);

  // click outside to close
  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open, onClose]);

  if (!open) return null;

  const prices = {
    low: extractPrice(content, /günstiger preis.*?:\s*([\d.,\- ]+)/i),
    market: extractPrice(content, /marktpreis.*?:\s*([\d.,\- ]+)/i),
    max: extractPrice(content, /höchstpreis.*?:\s*([\d.,\- ]+)/i),
  };

  return (
    <div className={styles.overlay}>
      <AnimatePresence>
        <motion.div
          className={styles.box}
          ref={boxRef}
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          <button className={styles.closeButton} onClick={onClose}>
            ✕
          </button>

          <div className={styles.content}>
            {content.split("\n").map((line, i) => {
              let boxClass = styles.resultLine;
              let icon = "💬";

              if (line.toLowerCase().includes("günstiger preis")) {
                boxClass += ` ${styles.low}`;
                icon = "🟢";
              } else if (line.toLowerCase().includes("marktpreis")) {
                boxClass += ` ${styles.market}`;
                icon = "🟠";
              } else if (line.toLowerCase().includes("höchstpreis")) {
                boxClass += ` ${styles.max}`;
                icon = "🔴";
              }

              return (
                <motion.div
                  key={i}
                  className={boxClass}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.15, duration: 0.4 }}
                >
                  <span className={styles.resultIcon}>{icon}</span>
                  <p className={styles.resultText}>{line}</p>
                </motion.div>
              );
            })}
          </div>

          {prices.low && prices.market && prices.max && (
            <div className={styles.chartWrapper}>
              <Bar
                data={{
                  labels: ["Günstiger Preis", "Marktpreis", "Höchstpreis"],
                  datasets: [
                    {
                      label: "Preis (€)",
                      data: [prices.low, prices.market, prices.max],
                      backgroundColor: ["#1c591caa", "#eab308aa", "#b91c1caa"],
                      borderRadius: 10,
                      barThickness: 40,
                    },
                  ],
                }}
                options={{
                  responsive: true,
                  plugins: {
                    legend: { display: false },
                    tooltip: {
                      callbacks: { label: (ctx) => `€ ${ctx.raw as number}` },
                    },
                  },
                  scales: {
                    y: {
                      beginAtZero: true,
                      ticks: {
                        callback: (value) => `€${value as string}`,
                      },
                      grid: { color: "#ffffff11" },
                    },
                    x: { grid: { display: false } },
                  },
                }}
              />
            </div>
          )}

          <div className={styles.footer}>
            <p>© 2025 AutoPreisScheck.de - KI-Power</p>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function extractPrice(text: string, regex: RegExp): number | null {
  if (!text || typeof text !== "string") return null;
  const match = text.match(regex);
  if (match && match[1]) {
    const cleaned = match[1]
      .split("-")[0]
      .replace(/[^\d.,]/g, "")
      .replace(/\./g, "")
      .replace(",", ".");
    const val = parseFloat(cleaned);
    return Number.isFinite(val) ? val : null;
  }
  return null;
}
