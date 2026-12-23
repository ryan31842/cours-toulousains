import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import AdminLoginForm from "@/components/AdminLoginForm";
import { LockIcon } from "@/components/Icons";
import { isAdminAuthenticated, isAdminConfigured } from "@/lib/admin";

export const metadata: Metadata = {
  title: "Connexion administration",
  description: "Accès réservé à l'administration de Cours Toulousains.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  if (await isAdminAuthenticated()) redirect("/admin");

  return (
    <div className="admin-login-page">
      <div className="container admin-login-page-container">
        <div className="admin-login-card">
          <span className="admin-login-icon">
            <LockIcon size={24} />
          </span>
          <p className="eyebrow">Administration</p>
          <h1>
            Accès <em>administrateur.</em>
          </h1>
          <p className="admin-login-lead">
            Connectez-vous pour valider les professeurs, retirer une validation ou supprimer une fiche.
          </p>
          {isAdminConfigured() ? (
            <AdminLoginForm idPrefix="page" />
          ) : (
            <p className="notice notice-info">
              L&apos;administration n&apos;est pas encore configurée. Ajoutez les variables d&apos;environnement
              ADMIN_EMAIL et ADMIN_PASSWORD.
            </p>
          )}
          <Link href="/" className="admin-back-link">
            ← Retour à l&apos;accueil
          </Link>
        </div>
      </div>
    </div>
  );
}
