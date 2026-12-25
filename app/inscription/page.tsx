import type { Metadata } from "next";
import AuthAside from "@/components/AuthAside";
import AuthForm from "@/components/AuthForm";
import AuthSessionGate from "@/components/AuthSessionGate";

export const metadata: Metadata = {
  title: "Créer un compte parent",
  description: "Créez votre compte parent pour réserver un cours particulier à Toulouse.",
  robots: { index: false, follow: true },
};

// Page statique : un visiteur déjà connecté est redirigé côté navigateur.
export const revalidate = 3600;

export default function SignupPage() {
  return (
    <div className="auth-page">
      <AuthSessionGate />
      <div className="container auth-container">
        <div className="auth-grid">
          <AuthAside />
          <div className="auth-card">
            <p className="eyebrow">Espace parent</p>
            <h1>
              Votre espace parent, <em>en un instant.</em>
            </h1>
            <p className="auth-lead">
              Un compte gratuit pour réserver les cours de vos enfants en quelques clics.
            </p>
            <AuthForm mode="signup" nextPath={null} />
          </div>
        </div>
      </div>
    </div>
  );
}
