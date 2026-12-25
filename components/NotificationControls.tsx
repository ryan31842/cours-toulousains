"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check } from "./Icons";
import { refreshSession } from "./useSession";

export function NotificationToggle({ initialEnabled }: { initialEnabled: boolean }) {
  const router = useRouter();
  const [enabled, setEnabled] = useState(initialEnabled);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setEnabled(initialEnabled);
  }, [initialEnabled]);

  async function toggle() {
    if (loading) return;
    const next = !enabled;
    // Bascule visible immédiatement, annulée si le serveur refuse.
    setEnabled(next);
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/prof/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled: next }),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setEnabled(!next);
        setError(data.error ?? "Impossible de modifier les notifications.");
        return;
      }
      router.refresh();
    } catch {
      setEnabled(!next);
      setError("Connexion impossible. Réessayez.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="notif-toggle-wrap">
      <button
        type="button"
        className={`switch${enabled ? " is-on" : ""}`}
        role="switch"
        aria-checked={enabled}
        aria-label="Recevoir une notification à chaque nouveau client"
        onClick={toggle}
        disabled={loading}
      >
        <span className="switch-thumb" />
      </button>
      <span className={`notif-toggle-label ${enabled ? "is-on" : "is-off"}`}>
        {loading ? "Mise à jour…" : enabled ? "Notifications activées" : "Notifications désactivées"}
      </span>
      {error ? (
        <span className="notif-toggle-error" role="alert">
          {error}
        </span>
      ) : null}
    </div>
  );
}

export function MarkAllReadButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function markAllRead() {
    if (loading) return;
    setLoading(true);
    try {
      await fetch("/api/prof/notifications/lire", { method: "POST" });
      refreshSession();
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <button type="button" className="btn btn-ghost btn-sm" onClick={markAllRead} disabled={loading}>
      <Check size={16} />
      {loading ? "Un instant…" : "Marquer comme lu"}
    </button>
  );
}
