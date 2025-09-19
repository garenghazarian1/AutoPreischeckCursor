"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

export interface BeforeInstallPromptEvent extends Event {
  readonly platforms: readonly string[];
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

type NavStandalone = Navigator & { standalone?: boolean };

export function usePWAInstall() {
  const deferred = useRef<BeforeInstallPromptEvent | null>(null);
  const [canInstall, setCanInstall] = useState(false);
  const [installed, setInstalled] = useState(false);

  // Read UA once, guarded for SSR
  const ua = useMemo(
    () =>
      typeof window !== "undefined" ? window.navigator.userAgent || "" : "",
    []
  );

  const isStandalone = useMemo(() => {
    if (typeof window === "undefined") return false;
    const nav = window.navigator as NavStandalone;
    return (
      !!nav.standalone ||
      window.matchMedia?.("(display-mode: standalone)").matches === true
    );
  }, []);

  const isAndroid = useMemo(() => /Android/i.test(ua), [ua]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    if (isStandalone) setInstalled(true);

    const onBIP = (e: Event) => {
      e.preventDefault();
      deferred.current = e as BeforeInstallPromptEvent;
      setCanInstall(true);
    };

    const onInstalled = () => {
      setInstalled(true);
      setCanInstall(false);
      deferred.current = null;
    };

    window.addEventListener("beforeinstallprompt", onBIP);
    window.addEventListener("appinstalled", onInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", onBIP);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, [isStandalone]);

  const promptInstall = useCallback(async (): Promise<
    "accepted" | "dismissed" | "unavailable"
  > => {
    const ev = deferred.current;
    if (!ev) return "unavailable";
    await ev.prompt();
    const { outcome } = await ev.userChoice;
    if (outcome === "accepted") {
      setInstalled(true);
      setCanInstall(false);
      deferred.current = null;
    }
    return outcome;
  }, []);

  return { canInstall, promptInstall, installed, isStandalone, isAndroid };
}
