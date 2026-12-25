import type { Metadata } from "next";
import Link from "next/link";
import AuthForm from "@/components/AuthForm";
import AuthSessionGate, { ParentAccountNotice } from "@/components/AuthSessionGate";
import { ArrowRight, Bell, CalendarIcon, FileText, Sparkles } from "@/components/Icons";

export const metadata: Metadata = {
  title: "Connexion professeur",
  description: "Connectez-vous à votre espace professeur Cours Toulousains.",
  robots: { index: false, follow: true },
};

// Page statique : un professeur déjà connecté est redirigé côté navigateur.
export const revalidate = 3600;

export default function ProfLoginPage() {
  return (
    <div className="auth-page">
      <AuthSessionGate mode="teacher" />
      <div className="container auth-container">
        <div className="auth-grid">
          <aside className="auth-aside prof-auth-aside">
            <div className="auth-aside-top">
              <p className="auth-aside-eyebrow">
                <Sparkles size={15} />
                Espace prof
              </p>
              <h2>
                Vos élèves frappent <em>à la porte.</em>
              </h2>
              <p className="auth-aside-text">
                Connectez-vous pour suivre vos notifications, vos prochains cours et votre fiche publique.
              </p>
            </div>
            <div className="prof-auth-steps">
              <span>
                <FileText size={16} /> CV et présentation en ligne
              </span>
              <span>
                <CalendarIcon size={16} /> Emploi du temps visible par les parents
              </span>
              <span>
                <Bell size={16} /> Notification à chaque nouveau client
              </span>
            </div>
          </aside>

          <div className="auth-card">
            <p className="eyebrow">Espace prof</p>
            <h1>
              Retrouvez vos <em>élèves.</em>
            </h1>
            <p className="auth-lead">Connectez-vous avec votre adresse email de professeur.</p>
            <ParentAccountNotice />
            <AuthForm mode="login" nextPath="/prof/espace" hideSwitch />
            <p className="auth-switch">
              Pas encore inscrit comme prof ?{" "}
              <Link href="/prof">
                Créer ma fiche prof <ArrowRight size={14} />
              </Link>
            </p>
            <p className="auth-switch auth-switch-secondary">
              <Link href="/clients">Je cherche plutôt un professeur (espace client)</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
