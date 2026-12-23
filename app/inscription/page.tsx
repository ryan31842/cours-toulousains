import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AuthAside from "@/components/AuthAside";
import AuthForm from "@/components/AuthForm";
import { getCurrentUser } from "@/lib/auth";
import { safeNextPath } from "@/lib/navigation";

export const metadata: Metadata = {
  title: "Créer un compte parent",
  description: "Créez votre compte parent pour réserver un cours particulier à Toulouse.",
  robots: { index: false, follow: true },
};

export default async function SignupPage({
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
              Votre espace parent, <em>en un instant.</em>
            </h1>
            <p className="auth-lead">
              Un compte gratuit pour réserver les cours de vos enfants en quelques clics.
            </p>
            <AuthForm mode="signup" nextPath={nextPath} />
          </div>
        </div>
      </div>
    </div>
  );
}
