// components/autoValidationForm/inputTooltip/InputTooltip.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./InputTooltip.module.css";
import InnerImageZoom from "react-inner-image-zoom";
import "react-inner-image-zoom/lib/styles.min.css";

interface InputTooltipProps {
  imageSrc: string;
  message: string;
  altText?: string;
}

export default function InputTooltip({ imageSrc, message }: InputTooltipProps) {
  const [show, setShow] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Hide tooltip when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setShow(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className={styles.wrapper} ref={wrapperRef}>
      <span
        className={styles.icon}
        onClick={() => setShow((prev) => !prev)}
        aria-label="info"
      >
        ❓
      </span>

      {show && (
        <div className={styles.tooltip}>
          {imageSrc && (
            <InnerImageZoom
              src={imageSrc}
              zoomSrc={imageSrc}
              zoomType="click"
              zoomScale={0.5}
              width={260}
              className={styles.image}
            />
          )}
          {message && <p className={styles.text}>{message}</p>}
        </div>
      )}
    </div>
  );
}
