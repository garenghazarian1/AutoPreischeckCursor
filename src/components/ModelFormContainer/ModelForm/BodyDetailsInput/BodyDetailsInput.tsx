// src/components/ModelFormContainer/ModelForm/BodyDetailsInput/BodyDetailsInput.tsx
"use client";

import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { motion } from "framer-motion";
import styles from "./BodyDetailsInput.module.css";
import { useModelContext } from "@/components/ModelFormContainer/ModelFormContext/ModelFormContext";

export default function BodyDetailsInput({
  animationDelay = 1.2,
}: {
  animationDelay?: number;
}) {
  const { state, actions } = useModelContext();

  // ---- options
  const SEAT_OPTS = useMemo(() => ["2", "3", "4", "5", "6", "7", "8", "9"], []);
  const DOOR_OPTS = useMemo(() => ["2", "3", "4", "5"], []);

  // ---- refs & open state
  const wrapRef = useRef<HTMLDivElement | null>(null);

  const [openSeats, setOpenSeats] = useState(false);
  const [activeSeatIdx, setActiveSeatIdx] = useState(0);

  const [openDoors, setOpenDoors] = useState(false);
  const [activeDoorIdx, setActiveDoorIdx] = useState(0);

  // ---- filtered lists
  const filteredSeats = useMemo(() => {
    const q = state.seats.trim();
    return q ? SEAT_OPTS.filter((o) => o.includes(q)) : SEAT_OPTS;
  }, [state.seats, SEAT_OPTS]);

  const filteredDoors = useMemo(() => {
    const q = state.doors.trim();
    return q ? DOOR_OPTS.filter((o) => o.includes(q)) : DOOR_OPTS;
  }, [state.doors, DOOR_OPTS]);

  // keep indices in range
  useEffect(() => {
    if (activeSeatIdx >= filteredSeats.length) setActiveSeatIdx(0);
  }, [filteredSeats.length, activeSeatIdx]);
  useEffect(() => {
    if (activeDoorIdx >= filteredDoors.length) setActiveDoorIdx(0);
  }, [filteredDoors.length, activeDoorIdx]);

  // close on outside click/touch
  useEffect(() => {
    if (!openSeats && !openDoors) return;
    const onDown = (e: MouseEvent | TouchEvent) => {
      const t = e.target as Node;
      if (wrapRef.current && !wrapRef.current.contains(t)) {
        setOpenSeats(false);
        setOpenDoors(false);
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("touchstart", onDown, { passive: true });
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("touchstart", onDown);
    };
  }, [openSeats, openDoors]);

  // ---- handlers: Seats
  const selectSeats = useCallback(
    (val: string) => {
      actions.handleFieldChange("seats", val);
      setOpenSeats(false);
    },
    [actions]
  );

  const onSeatsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, "").slice(0, 1); // one digit
    actions.handleFieldChange("seats", raw);
    setOpenSeats(true);
    setActiveSeatIdx(0);
  };

  const onSeatsKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!filteredSeats.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpenSeats(true);
      setActiveSeatIdx((i) => (i + 1) % filteredSeats.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setOpenSeats(true);
      setActiveSeatIdx(
        (i) => (i - 1 + filteredSeats.length) % filteredSeats.length
      );
    } else if (e.key === "Enter") {
      e.preventDefault();
      const it = filteredSeats[activeSeatIdx];
      if (it) selectSeats(it);
    } else if (e.key === "Escape") {
      setOpenSeats(false);
    }
  };

  // ---- handlers: Doors
  const selectDoors = useCallback(
    (val: string) => {
      actions.handleFieldChange("doors", val);
      setOpenDoors(false);
    },
    [actions]
  );

  const onDoorsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, "").slice(0, 1);
    actions.handleFieldChange("doors", raw);
    setOpenDoors(true);
    setActiveDoorIdx(0);
  };

  const onDoorsKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!filteredDoors.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpenDoors(true);
      setActiveDoorIdx((i) => (i + 1) % filteredDoors.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setOpenDoors(true);
      setActiveDoorIdx(
        (i) => (i - 1 + filteredDoors.length) % filteredDoors.length
      );
    } else if (e.key === "Enter") {
      e.preventDefault();
      const it = filteredDoors[activeDoorIdx];
      if (it) selectDoors(it);
    } else if (e.key === "Escape") {
      setOpenDoors(false);
    }
  };

  // clearers
  const clearSeats = () => actions.handleFieldChange("seats", "");
  const clearDoors = () => actions.handleFieldChange("doors", "");
  const clearSliding = () => actions.handleFieldChange("slidingDoor", "");

  const isOpenSeats = openSeats && filteredSeats.length > 0;
  const isOpenDoors = openDoors && filteredDoors.length > 0;

  const seatsActiveId =
    isOpenSeats && filteredSeats[activeSeatIdx]
      ? `seats-opt-${activeSeatIdx}`
      : undefined;
  const doorsActiveId =
    isOpenDoors && filteredDoors[activeDoorIdx]
      ? `doors-opt-${activeDoorIdx}`
      : undefined;

  return (
    <motion.div
      className={styles.container}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: animationDelay }}
      ref={wrapRef}
    >
      {/* Anzahl Sitzplätze */}
      <div className={styles.inputGroup}>
        <label htmlFor="seats" className={styles.label}>
          Anzahl Sitzplätze
        </label>
        <div className={styles.inputWrapper}>
          <div className={styles.inputRow}>
            <input
              id="seats"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              value={state.seats}
              onChange={onSeatsChange}
              onFocus={() => {
                setOpenSeats(true);
                setOpenDoors(false);
              }}
              onKeyDown={onSeatsKeyDown}
              className={styles.input}
              placeholder="–"
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={isOpenSeats}
              aria-controls="seats-suggestions"
              aria-activedescendant={seatsActiveId}
            />
            {state.seats && (
              <button
                type="button"
                className={styles.clearIcon}
                onMouseDown={(e) => e.preventDefault()}
                onClick={clearSeats}
                aria-label="Sitzplätze zurücksetzen"
                title="Zurücksetzen"
              >
                {"\u274C\uFE0E"}
              </button>
            )}

            {isOpenSeats && (
              <ul
                id="seats-suggestions"
                role="listbox"
                className={styles.dropdown}
              >
                {filteredSeats.map((o, i) => (
                  <li
                    key={`${o}-${i}`}
                    id={`seats-opt-${i}`}
                    role="option"
                    aria-selected={i === activeSeatIdx}
                    className={`${styles.option} ${
                      i === activeSeatIdx ? styles.optionActive : ""
                    }`}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => selectSeats(o)}
                  >
                    {o}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* Anzahl der Türen */}
      <div className={styles.inputGroup}>
        <label htmlFor="doors" className={styles.label}>
          Anzahl der Türen
        </label>
        <div className={styles.inputWrapper}>
          <div className={styles.inputRow}>
            <input
              id="doors"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              value={state.doors}
              onChange={onDoorsChange}
              onFocus={() => {
                setOpenDoors(true);
                setOpenSeats(false);
              }}
              onKeyDown={onDoorsKeyDown}
              className={styles.input}
              placeholder="-"
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={isOpenDoors}
              aria-controls="doors-suggestions"
              aria-activedescendant={doorsActiveId}
            />
            {state.doors && (
              <button
                type="button"
                className={styles.clearIcon}
                onMouseDown={(e) => e.preventDefault()}
                onClick={clearDoors}
                aria-label="Türen zurücksetzen"
                title="Zurücksetzen"
              >
                {"\u274C\uFE0E"}
              </button>
            )}

            {isOpenDoors && (
              <ul
                id="doors-suggestions"
                role="listbox"
                className={styles.dropdown}
              >
                {filteredDoors.map((o, i) => (
                  <li
                    key={`${o}-${i}`}
                    id={`doors-opt-${i}`}
                    role="option"
                    aria-selected={i === activeDoorIdx}
                    className={`${styles.option} ${
                      i === activeDoorIdx ? styles.optionActive : ""
                    }`}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => selectDoors(o)}
                  >
                    {o}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* Schiebetür */}
      <div className={`${styles.inputGroup} ${styles.radioInputGroup}`}>
        <label className={styles.label}>Schiebetür</label>

        {/* Keep radios inside a fixed-height row so the x never shifts */}
        <div className={styles.inputWrapper}>
          <div className={styles.inputRow}>
            <div className={styles.radioGroup}>
              <label className={styles.radioOption}>
                <input
                  type="radio"
                  name="slidingDoor"
                  value="yes"
                  checked={state.slidingDoor === "yes"}
                  onChange={() =>
                    actions.handleFieldChange("slidingDoor", "yes")
                  }
                  className={styles.radioInput}
                />
                <span className={styles.radioText}>Ja</span>
              </label>

              <label className={styles.radioOption}>
                <input
                  type="radio"
                  name="slidingDoor"
                  value="no"
                  checked={state.slidingDoor === "no"}
                  onChange={() =>
                    actions.handleFieldChange("slidingDoor", "no")
                  }
                  className={styles.radioInput}
                />
                <span className={styles.radioText}>Nein</span>
              </label>
            </div>

            {state.slidingDoor && (
              <button
                type="button"
                className={styles.clearIcon}
                onMouseDown={(e) => e.preventDefault()}
                onClick={clearSliding}
                aria-label="Schiebetür zurücksetzen"
                title="Zurücksetzen"
              >
                {"\u274C\uFE0E"}
              </button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
