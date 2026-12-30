"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Check, CreditCard } from "./Icons";
import { validateRib } from "@/lib/rib";

type ProfRibFormProps = {
  initialHolder: string;
  initialIban: string;
  initialBic: string | null;
  hasRib: boolean;
};

/** Formulaire d'ajout ou de modification du RIB dans l'espace prof. */
export default function ProfRibForm({ initialHolder, initialIban, initialBic, hasRib }: ProfRibFormProps) {
  const router = useRouter();
  const [editing, setEditing] = useState(!hasRib);
  const [holder, setHolder] = useState(initialHolder);
  const [iban, setIban] = useState(initialIban);
  const [bic, setBic] = useState(initialBic ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  function resetFields() {
    setHolder(initialHolder);
    setIban(initialIban);
    setBic(initialBic ?? "");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    setError(null);
    setSaved(false);

    // Dans l'espace prof, le formulaire sert à enregistrer un RIB : l'IBAN y est demandé.
    const check = validateRib({ holder, iban, bic }, { requireIban: true });
    if (!check.ok) {
      setError(check.error);
      return;
    }

    setSaving(true);
    try {
      const response = await fetch("/api/prof/rib", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          holder: check.rib.holder,
          iban: check.rib.iban,
          bic: check.rib.bic ?? "",
        }),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "L'enregistrement du RIB a échoué.");
        return;
      }
      setHolder(check.rib.holder);
      setIban(check.rib.iban);
      setBic(check.rib.bic ?? "");
      setEditing(false);
      setSaved(true);
      router.refresh();
    } catch {
      setError("Connexion impossible. Vérifiez votre réseau et réessayez.");
    } finally {
      setSaving(false);
    }
  }

  if (!editing) {
    return (
      <div className="prof-rib-actions">
        {saved ? (
          <p className="prof-rib-saved" role="status">
            <Check size={15} /> RIB enregistré.
          </p>
        ) : null}
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => {
            setSaved(false);
            setError(null);
            resetFields();
            setEditing(true);
          }}
        >
          Modifier mon RIB
        </button>
      </div>
    );
  }

  return (
    <form className="prof-rib-form" onSubmit={handleSubmit} noValidate>
      <div className="field">
        <label htmlFor="profRibHolder">Titulaire du compte</label>
        <input
          id="profRibHolder"
          value={holder}
          onChange={(event) => setHolder(event.target.value)}
          placeholder="Camille Moreau"
          autoComplete="name"
          maxLength={80}
        />
      </div>
      <div className="field">
        <label htmlFor="profRibIban">IBAN</label>
        <input
          id="profRibIban"
          value={iban}
          onChange={(event) => setIban(event.target.value.toUpperCase())}
          placeholder="FR76 3000 6000 0112 3456 7890 189"
          maxLength={42}
          spellCheck={false}
          autoComplete="off"
        />
      </div>
      <div className="field">
        <label htmlFor="profRibBic">BIC (facultatif)</label>
        <input
          id="profRibBic"
          value={bic}
          onChange={(event) => setBic(event.target.value.toUpperCase())}
          placeholder="BNPAFRPP"
          maxLength={14}
          spellCheck={false}
          autoComplete="off"
        />
      </div>
      {error ? (
        <p className="form-error" role="alert">
          {error}
        </p>
      ) : null}
      <div className="prof-rib-form-actions">
        <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
          <CreditCard size={15} />
          {saving ? "Enregistrement…" : hasRib ? "Enregistrer le RIB" : "Ajouter mon RIB"}
        </button>
        {hasRib ? (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            disabled={saving}
            onClick={() => {
              setError(null);
              resetFields();
              setEditing(false);
            }}
          >
            Annuler
          </button>
        ) : null}
      </div>
    </form>
  );
}
