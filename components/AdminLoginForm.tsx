"use client";

import { useState, type FormEvent } from "react";

type AdminLoginFormProps = {
  compact?: boolean;
  idPrefix: string;
};

export default function AdminLoginForm({ compact = false, idPrefix }: AdminLoginFormProps) {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const emailId = `${idPrefix}-admin-email`;
  const passwordId = `${idPrefix}-admin-password`;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    setError(null);

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");
    if (!email || !password) {
      setError("Renseignez l'email et le mot de passe.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/admin/connexion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Connexion impossible. Réessayez.");
        setLoading(false);
        return;
      }
      window.location.assign("/admin");
    } catch {
      setError("Connexion impossible. Vérifiez votre réseau et réessayez.");
      setLoading(false);
    }
  }

  return (
    <form className={`admin-login-form${compact ? " is-compact" : ""}`} onSubmit={handleSubmit} noValidate>
      {error ? (
        <p className="admin-login-error" role="alert">
          {error}
        </p>
      ) : null}
      <div className="admin-login-fields">
        <div className="admin-login-field">
          <label htmlFor={emailId}>Email</label>
          <input
            id={emailId}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="username"
            placeholder="Email administrateur"
            required
            maxLength={254}
          />
        </div>
        <div className="admin-login-field">
          <label htmlFor={passwordId}>Mot de passe</label>
          <input
            id={passwordId}
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="Mot de passe"
            required
            maxLength={200}
          />
        </div>
        <button type="submit" className="btn btn-primary btn-sm admin-login-submit" disabled={loading}>
          {loading ? "Connexion…" : compact ? "Entrer" : "Se connecter"}
        </button>
      </div>
    </form>
  );
}
