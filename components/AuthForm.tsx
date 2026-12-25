"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { safeNextPath } from "@/lib/navigation";
import { setSession } from "./useSession";

type AuthFormProps = {
  mode: "login" | "signup";
  nextPath: string | null;
  hideSwitch?: boolean;
};

export default function AuthForm({ mode, nextPath, hideSwitch = false }: AuthFormProps) {
  const router = useRouter();
  const isSignup = mode === "signup";
  const [target, setTarget] = useState<string | null>(nextPath);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Sans paramètre serveur (pages statiques), la destination est lue dans l'URL côté navigateur.
  useEffect(() => {
    if (nextPath) return;
    setTarget(safeNextPath(new URLSearchParams(window.location.search).get("next")));
  }, [nextPath]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    setError(null);

    const formData = new FormData(event.currentTarget);
    const payload = isSignup
      ? {
          firstName: String(formData.get("firstName") ?? ""),
          lastName: String(formData.get("lastName") ?? ""),
          email: String(formData.get("email") ?? ""),
          password: String(formData.get("password") ?? ""),
        }
      : {
          email: String(formData.get("email") ?? ""),
          password: String(formData.get("password") ?? ""),
        };

    setLoading(true);
    try {
      const response = await fetch(`/api/auth/${isSignup ? "inscription" : "connexion"}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        role?: string;
        user?: { firstName?: string; role?: string };
      };

      if (!response.ok) {
        setError(data.error ?? "Une erreur est survenue. Réessayez.");
        setLoading(false);
        return;
      }

      // Met à jour l'en-tête tout de suite, sans attendre un rechargement de page.
      if (data.user?.firstName) {
        setSession({
          firstName: data.user.firstName,
          role: data.user.role === "teacher" ? "teacher" : "parent",
          unreadCount: 0,
        });
      }

      const isTeacherAccount = data.role === "teacher";
      let destination: string;
      if (target === "/prof/espace") {
        destination = isTeacherAccount ? "/prof/espace" : "/mes-cours";
      } else if (isTeacherAccount) {
        destination = target ?? "/prof/espace";
      } else {
        destination = target ?? (isSignup ? "/mes-cours?bienvenue=1" : "/mes-cours");
      }
      router.push(destination);
      router.refresh();
    } catch {
      setError("Connexion impossible. Vérifiez votre réseau et réessayez.");
      setLoading(false);
    }
  }

  return (
    <>
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {error ? (
          <p className="form-error" role="alert">
            {error}
          </p>
        ) : null}

        {isSignup ? (
          <div className="field-row">
            <div className="field">
              <label htmlFor="firstName">Prénom</label>
              <input
                id="firstName"
                name="firstName"
                type="text"
                autoComplete="given-name"
                placeholder="Claire"
                required
                minLength={2}
                maxLength={40}
              />
            </div>
            <div className="field">
              <label htmlFor="lastName">Nom</label>
              <input
                id="lastName"
                name="lastName"
                type="text"
                autoComplete="family-name"
                placeholder="Martin"
                required
                minLength={2}
                maxLength={40}
              />
            </div>
          </div>
        ) : null}

        <div className="field">
          <label htmlFor="email">Adresse email</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="claire.martin@email.fr"
            required
            maxLength={254}
          />
        </div>

        <div className="field">
          <label htmlFor="password">Mot de passe</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete={isSignup ? "new-password" : "current-password"}
            placeholder={isSignup ? "8 caractères minimum" : "Votre mot de passe"}
            required
            minLength={isSignup ? 8 : undefined}
            maxLength={100}
          />
          {isSignup ? <span className="field-hint">8 caractères minimum. Vous pourrez le changer plus tard.</span> : null}
        </div>

        <button type="submit" className="btn btn-primary btn-lg btn-block auth-submit" disabled={loading}>
          {loading ? "Un instant…" : isSignup ? "Créer mon compte" : "Se connecter"}
        </button>
      </form>

      {hideSwitch ? null : (
        <p className="auth-switch">
          {isSignup ? (
            <>
              Déjà un compte ?{" "}
              <a href={`/connexion${target ? `?next=${encodeURIComponent(target)}` : ""}`}>Se connecter</a>
            </>
          ) : (
            <>
              Pas encore de compte ?{" "}
              <a href={`/inscription${target ? `?next=${encodeURIComponent(target)}` : ""}`}>Créer un compte</a>
            </>
          )}
        </p>
      )}
    </>
  );
}
