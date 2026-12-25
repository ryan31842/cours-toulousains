"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LogoutButton({ onLoggedOut }: { onLoggedOut?: () => void }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    if (loading) return;
    setLoading(true);
    try {
      await fetch("/api/auth/deconnexion", { method: "POST" });
    } finally {
      onLoggedOut?.();
      router.push("/");
      router.refresh();
      setLoading(false);
    }
  }

  return (
    <button type="button" className="logout-btn" onClick={handleLogout} disabled={loading}>
      {loading ? "…" : "Déconnexion"}
    </button>
  );
}
