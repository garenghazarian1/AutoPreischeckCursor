"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  FaTiktok,
  FaInstagram,
  FaFacebook,
  //   FaWhatsapp,
  FaEnvelope,
  //   FaPhone,
  FaEllipsisVertical,
} from "react-icons/fa6";
import styles from "./MoreMenu.module.css";

// Adjust this import path if your file lives elsewhere:
// import FooterInstallButton from "@/components/pwa/FooterInstallButton";
import Footer from "../footer/Footer";

export default function MoreMenu() {
  const [open, setOpen] = useState(false);

  // Close on ESC
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    if (open) document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  // Prevent body scroll when open (simple lock)
  useEffect(() => {
    if (open) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prev;
      };
    }
  }, [open]);

  return (
    <>
      {/* Three-dots trigger */}
      <button
        type="button"
        className={styles.trigger}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls="more-menu-overlay"
        onClick={() => setOpen(true)}
        title="Mehr"
      >
        <FaEllipsisVertical className={styles.triggerIcon} />
      </button>

      {open && (
        <aside
          id="more-menu-overlay"
          role="dialog"
          aria-modal="true"
          className={styles.overlay}
        >
          <div className={styles.sheet}>
            <button
              type="button"
              className={styles.close}
              aria-label="Schließen"
              onClick={() => setOpen(false)}
              title="Schließen"
            >
              ×
            </button>

            <div className={styles.content}>
              {/* Social links */}
              <section aria-label="Social media" className={styles.section}>
                <h3 className={styles.sectionTitle}>Folgen & Kontakt</h3>
                <div className={styles.socialBar}>
                  <Link
                    href="https://www.tiktok.com/@autopreisscheck.de?_t=ZN-8zioOz4USSk&_r=1"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.socialItem}
                    aria-label="TikTok"
                  >
                    <FaTiktok className={styles.icon} />
                    <span>TikTok</span>
                  </Link>
                  <Link
                    href="https://www.instagram.com/autopreisscheck.de?igsh=ODE5bWdoaHJ1Y3lt"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.socialItem}
                    aria-label="Instagram"
                  >
                    <FaInstagram className={styles.icon} />
                    <span>Instagram</span>
                  </Link>
                  <Link
                    href="https://www.facebook.com/profile.php?id=61580850380745&rdid=mK7QFErryOHWqFzq&share_url=https%3A%2F%2Fwww.facebook.com%2Fshare%2F1BZcCLviiH%2F#"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.socialItem}
                    aria-label="Facebook"
                  >
                    <FaFacebook className={styles.icon} />
                    <span>Facebook</span>
                  </Link>
                  {/* <Link
                    href="https://wa.me/491622009112"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.socialItem}
                    aria-label="WhatsApp"
                  >
                    <FaWhatsapp className={styles.icon} />
                    <span>WhatsApp</span>
                  </Link> */}
                  <Link
                    href="mailto:autopreisscheck@gmail.com"
                    className={styles.socialItem}
                    aria-label="Email"
                  >
                    <FaEnvelope className={styles.icon} />
                    <span>Email</span>
                  </Link>
                </div>
              </section>

              {/* Visible phone + email (clickable) */}
              <section className={styles.section}>
                {/*<div className={styles.contactRow}>
                  <FaPhone className={styles.contactIcon} />
                  <Link
                    href="tel:+491622009112"
                    className={styles.contactLink}
                    aria-label="Telefon"
                  >
                    +49&nbsp;162&nbsp;200&nbsp;9112
                  </Link>
                </div>*/}
                <div className={styles.contactRow}>
                  <FaEnvelope className={styles.contactIcon} />
                  <Link
                    href="mailto:autopreisscheck@gmail.com"
                    className={styles.contactLink}
                    aria-label="E-Mail"
                  >
                    autopreisscheck@gmail.com
                  </Link>
                </div>
              </section>

              {/* Download / Install CTA */}
              {/* <section className={styles.section}>
                <FooterInstallButton showEverywhere />
              </section> */}

              <Footer />
            </div>
          </div>
        </aside>
      )}
    </>
  );
}
