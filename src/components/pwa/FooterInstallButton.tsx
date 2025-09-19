"use client";

import { usePWAInstall } from "./usePWAInstall";
import styles from "./FooterInstallButton.module.css";

/** Android robot glyph (inherits currentColor -> white) */
function AndroidIcon() {
  return (
    <svg
      className={styles.glyph}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      fill="currentColor" // <- ensure white via currentColor
    >
      <path d="M8.1 3.3 6.9 1.6a.5.5 0 0 1 .83-.56l1.3 1.8a6.4 6.4 0 0 1 5.84 0l1.3-1.8a.5.5 0 1 1 .83.56l-1.2 1.7A6.02 6.02 0 0 1 18 8H6a6.02 6.02 0 0 1 2.1-4.7ZM5 9.5A.5.5 0 0 1 5.5 9h13a.5.5 0 0 1 .5.5V17a2 2 0 0 1-2 2v2.5a.5.5 0 0 1-1 0V19h-8v2.5a.5.5 0 0 1-1 0V19a2 2 0 0 1-2-2V9.5ZM7 11v5h10v-5H7Zm-3 1.5a.5.5 0 0 1 1 0v2a.5.5 0 0 1-1 0v-2Zm16 0a.5.5 0 0 1 1 0v2a.5.5 0 0 1-1 0v-2Z" />
    </svg>
  );
}

export default function FooterInstallButton({
  showEverywhere = false,
}: {
  showEverywhere?: boolean;
}) {
  const { canInstall, promptInstall, installed, isAndroid } = usePWAInstall();

  if (installed) return null;
  if (!isAndroid && !showEverywhere) return null;

  const onClick = async () => {
    const result = await promptInstall();
    if (result === "unavailable") {
      alert("Auf Android: Menü (⋮) in Chrome → „App installieren“.");
    }
  };

  return (
    <button
      type="button"
      className={styles.installBtn}
      onClick={onClick}
      aria-label="AutoPreisScheck auf Android installieren"
      title={canInstall ? "Installieren" : "Installationsanleitung"}
    >
      <AndroidIcon />
      App installieren
    </button>
  );
}
