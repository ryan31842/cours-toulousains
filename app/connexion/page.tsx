import type { Metadata } from "next";
import AuthAside from "@/components/AuthAside";
import AuthForm from "@/components/AuthForm";
import AuthSessionGate from "@/components/AuthSessionGate";

export const metadata: Metadata = {
  title: "Connexion parent",
  description: "Connectez-vous à votre espace parent pour réserver un cours particulier à Toulouse.",
  robots: { index: false, follow: true },
};

// Page statique : un visiteur déjà connecté est redirigé côté navigateur.
export const revalidate = 3600;

export default function LoginPage() {
  return (
    <div className="auth-page">
      <AuthSessionGate />
      <div className="container auth-container">
        <div className="auth-grid">
          <AuthAside />
          <div className="auth-card">
            <p className="eyebrow">Espace parent</p>
            <h1>
              Content de vous <em>revoir.</em>
            </h1>
            <p className="auth-lead">Connectez-vous pour réserver un cours et retrouver vos créneaux.</p>
            <AuthForm mode="login" nextPath={null} />
          </div>
        </div>
      </div>
    </div>
  );
}
