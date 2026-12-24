"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type AdminTeacherActionsProps = {
  id: number;
  approved: boolean;
  name: string;
};

export default function AdminTeacherActions({ id, approved, name }: AdminTeacherActionsProps) {
  const router = useRouter();
  const [isApproved, setIsApproved] = useState(approved);
  const [busy, setBusy] = useState<"approve" | "delete" | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setIsApproved(approved);
  }, [approved]);

  async function toggleApproval() {
    if (busy) return;
    const next = !isApproved;
    // Bouton mis à jour immédiatement, annulé si le serveur refuse.
    setIsApproved(next);
    setError(null);
    setBusy("approve");
    try {
      const response = await fetch(`/api/admin/enseignants/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ approved: next }),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setIsApproved(!next);
        setError(data.error ?? "La mise à jour a échoué.");
        setBusy(null);
        return;
      }
      router.refresh();
      setBusy(null);
    } catch {
      setIsApproved(!next);
      setError("Connexion impossible. Réessayez.");
      setBusy(null);
    }
  }

  async function removeTeacher() {
    if (busy) return;
    const confirmed = window.confirm(
      `Supprimer définitivement la fiche de ${name} ? Le compte professeur et ses notifications seront supprimés. Cette action est irréversible.`,
    );
    if (!confirmed) return;

    setError(null);
    setBusy("delete");
    try {
      const response = await fetch(`/api/admin/enseignants/${id}`, { method: "DELETE" });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "La suppression a échoué.");
        setBusy(null);
        return;
      }
      router.refresh();
      setBusy(null);
    } catch {
      setError("Connexion impossible. Réessayez.");
      setBusy(null);
    }
  }

  return (
    <div className="admin-actions">
      <div className="admin-actions-buttons">
        <button
          type="button"
          className={isApproved ? "btn btn-ghost btn-sm" : "btn btn-primary btn-sm"}
          onClick={toggleApproval}
          disabled={busy !== null}
        >
          {busy === "approve" ? "Mise à jour…" : isApproved ? "Retirer la validation" : "Valider ce prof"}
        </button>
        <button type="button" className="admin-delete-btn" onClick={removeTeacher} disabled={busy !== null}>
          {busy === "delete" ? "Suppression…" : "Supprimer"}
        </button>
      </div>
      {error ? (
        <p className="admin-action-error" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
