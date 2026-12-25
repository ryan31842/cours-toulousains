"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const VISITOR_KEY = "cdc_visitor";
const VISITOR_ID = /^[a-zA-Z0-9-]{8,64}$/;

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

/** Envoie une page vue à l'administration, sans compter les pages d'administration. */
export default function VisitTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || /^\/(admin|api|_next|__freebuff)/.test(pathname)) return;
    const payload = JSON.stringify({ path: pathname, visitorId: getVisitorId() });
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
