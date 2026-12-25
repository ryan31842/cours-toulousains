import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import TeacherOnboarding from "@/components/TeacherOnboarding";
import { ArrowRight, Check } from "@/components/Icons";
import { getCurrentUser } from "@/lib/auth";
import { TEACHER_PAY_LABEL } from "@/lib/constants";
import { SITE_NAME, socialMetadata } from "@/lib/seo";

const PROF_TITLE = "Devenir professeur particulier à Toulouse";
const PROF_DESCRIPTION = `Créez votre fiche de professeur particulier à Toulouse : CV, photo, emploi du temps, professions, email et notifications de nouveaux clients. Rémunération : ${TEACHER_PAY_LABEL} par heure enseignée.`;

export const metadata: Metadata = {
  title: PROF_TITLE,
  description: PROF_DESCRIPTION,
  alternates: { canonical: "/prof" },
  ...socialMetadata({
    title: `${PROF_TITLE} · ${SITE_NAME}`,
    description: PROF_DESCRIPTION,
    path: "/prof",
  }),
};

export default async function ProfOnboardingPage() {
  const user = await getCurrentUser();
  if (user?.role === "teacher") redirect("/prof/espace");

  return (
    <div className="onboarding-page">
      <div className="container onboarding-container">
        <div className="onboarding-head">
          <div className="onboarding-head-copy">
            <p className="eyebrow">Espace prof</p>
            <h1>
              Votre fiche prof, <em>étape par étape.</em>
            </h1>
            <p>
              Renseignez votre CV, votre photo, vos disponibilités et vos professions. Chaque heure enseignée est
              rémunérée {TEACHER_PAY_LABEL}. Votre fiche est vérifiée par l&apos;administration avant d&apos;être
              visible par les parents. À la fin, activez vos notifications pour être prévenu dès qu&apos;un client
              réserve un cours avec vous.
            </p>
            <ul className="onboarding-points">
              <li>
                <Check size={15} /> CV et présentation
              </li>
              <li>
                <Check size={15} /> Photo obligatoire
              </li>
              <li>
                <Check size={15} /> Emploi du temps hebdomadaire
              </li>
              <li>
                <Check size={15} /> Validation par l&apos;administration avant publication
              </li>
              <li>
                <Check size={15} /> {TEACHER_PAY_LABEL} par heure enseignée
              </li>
              <li>
                <Check size={15} /> Notifications de nouveaux clients
              </li>
            </ul>
          </div>
          <div className="onboarding-head-side">
            <div className="onboarding-price">
              <span>{TEACHER_PAY_LABEL}</span>
              <small>par heure enseignée</small>
            </div>
            <Link href="/prof/connexion" className="onboarding-login">
              Déjà inscrit ? <strong>Se connecter</strong>
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>

        {user ? (
          <p className="notice notice-info onboarding-parent-note">
            Vous êtes actuellement connecté(e) en tant que parent ({user.firstName}). En terminant ce parcours, votre
            session basculera vers votre nouvel espace professeur.
          </p>
        ) : null}

        <TeacherOnboarding />

        <p className="onboarding-foot-note">
          <Link href="/">← Changer d&apos;espace</Link>
        </p>
      </div>
    </div>
  );
}
