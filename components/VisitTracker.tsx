"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const VISITOR_KEY = "cdc_visitor";
const SOURCE_KEY = "cdc_ref";
const VISITOR_ID = /^[a-zA-Z0-9-]{8,64}$/;

type SourceInfo = { referrer: string; utmSource: string };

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
    const source = getSourceInfo();
    const payload = JSON.stringify({
      path: pathname,
      visitorId: getVisitorId(),
      referrer: source.referrer.slice(0, 1000),
      utmSource: source.utmSource.slice(0, 80),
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
  }, [pathname]);

  return null;
}
