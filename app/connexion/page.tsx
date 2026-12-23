import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AuthAside from "@/components/AuthAside";
import AuthForm from "@/components/AuthForm";
import { getCurrentUser } from "@/lib/auth";
import { safeNextPath } from "@/lib/navigation";

export const metadata: Metadata = {
  title: "Connexion parent",
  description: "Connectez-vous à votre espace parent pour réserver un cours particulier à Toulouse.",
  robots: { index: false, follow: true },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const nextPath = safeNextPath(params.next);
  const user = await getCurrentUser();
  if (user) redirect(nextPath ?? (user.role === "teacher" ? "/prof/espace" : "/mes-cours"));

  return (
    <div className="auth-page">
      <div className="container auth-container">
        <div className="auth-grid">
          <AuthAside />
          <div className="auth-card">
            <p className="eyebrow">Espace parent</p>
            <h1>
              Content de vous <em>revoir.</em>
            </h1>
            <p className="auth-lead">Connectez-vous pour réserver un cours et retrouver vos créneaux.</p>
            <AuthForm mode="login" nextPath={nextPath} />
          </div>
        </div>
      </div>
    </div>
  );
}
