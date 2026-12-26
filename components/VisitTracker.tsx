"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const VISITOR_KEY = "cdc_visitor";
const SOURCE_KEY = "cdc_ref";
const VISITOR_ID = /^[a-zA-Z0-9-]{8,64}$/;

type SourceInfo = { referrer: string; utmSource: string };

type ClientInfo = {
  platform?: string;
  platformVersion?: string;
  model?: string;
  architecture?: string;
  screen?: string;
};

/** Informations que le navigateur peut donner sur l'appareil : système, modèle (Android) et taille d'écran. */
async function getClientInfo(): Promise<ClientInfo> {
  const info: ClientInfo = {};
  try {
    if (typeof window !== "undefined" && window.screen) {
      info.screen = `${window.screen.width}x${window.screen.height}`;
    }
    const uaData = (
      navigator as Navigator & {
        userAgentData?: { getHighEntropyValues?: (hints: string[]) => Promise<Record<string, unknown>> };
      }
    ).userAgentData;
    if (uaData && typeof uaData.getHighEntropyValues === "function") {
      const values = await uaData.getHighEntropyValues(["platform", "platformVersion", "model", "architecture"]);
      if (typeof values.platform === "string") info.platform = values.platform;
      if (typeof values.platformVersion === "string") info.platformVersion = values.platformVersion;
      if (typeof values.model === "string" && values.model) info.model = values.model;
      if (typeof values.architecture === "string") info.architecture = values.architecture;
    }
  } catch {
    // Le navigateur ne donne pas ces informations : on envoie seulement ce qui est disponible.
  }
  return info;
}

/** Identifiant anonyme du navigateur, gardé localement, pour compter un visiteur une fois par jour. */
function getVisitorId(): string {
  try {
    const existing = window.localStorage.getItem(VISITOR_KEY);
    if (existing && VISITOR_ID.test(existing)) return existing;
    const created =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
    window.localStorage.setItem(VISITOR_KEY, created);
    return created;
  } catch {
    return "";
  }
}

/** Retient pendant l'onglet le site d'où vient le visiteur, pour l'attribuer à toutes ses pages. */
function getSourceInfo(): SourceInfo {
  let fallbackReferrer = "";
  try {
    fallbackReferrer = typeof document !== "undefined" ? document.referrer || "" : "";
    const stored = window.sessionStorage.getItem(SOURCE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored) as Partial<SourceInfo>;
      return {
        referrer: typeof parsed.referrer === "string" ? parsed.referrer : "",
        utmSource: typeof parsed.utmSource === "string" ? parsed.utmSource : "",
      };
    }
    const utmSource = new URLSearchParams(window.location.search).get("utm_source") || "";
    const info: SourceInfo = { referrer: fallbackReferrer, utmSource };
    window.sessionStorage.setItem(SOURCE_KEY, JSON.stringify(info));
    return info;
  } catch {
    return { referrer: fallbackReferrer, utmSource: "" };
  }
}

/** Envoie une page vue à l'administration, sans compter les pages d'administration. */
export default function VisitTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || /^\/(admin|api|_next|__freebuff)/.test(pathname)) return;
    let cancelled = false;
    const send = async () => {
      const clientInfo = await getClientInfo();
      if (cancelled) return;
      const source = getSourceInfo();
      const payload = JSON.stringify({
        path: pathname,
        visitorId: getVisitorId(),
        referrer: source.referrer.slice(0, 1000),
        utmSource: source.utmSource.slice(0, 80),
        ...clientInfo,
      });
      if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
        navigator.sendBeacon("/api/visits", new Blob([payload], { type: "application/json" }));
        return;
      }
      void fetch("/api/visits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
        keepalive: true,
      }).catch(() => undefined);
    };
    void send();
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  return null;
}
