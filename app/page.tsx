import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Bell,
  CalendarIcon,
  Check,
  FileText,
  GraduationCap,
  Mail,
} from "@/components/Icons";
import SubjectTicker from "@/components/SubjectTicker";
import { getCurrentUser } from "@/lib/auth";
import { PRICE_LABEL } from "@/lib/constants";
import { COURS_ALL, coursPath } from "@/lib/cours";
import { HOME_DESCRIPTION, SITE_NAME, socialMetadata } from "@/lib/seo";

const PAGE_TITLE = `${SITE_NAME} — Cours particuliers à Toulouse, ${PRICE_LABEL} l'heure`;

export const metadata: Metadata = {
  title: { absolute: PAGE_TITLE },
  description: HOME_DESCRIPTION,
  alternates: { canonical: "/" },
  ...socialMetadata({ title: PAGE_TITLE, description: HOME_DESCRIPTION, path: "/" }),
};

export default async function RoleChoicePage() {
  const user = await getCurrentUser();
  const spaceHref = user?.role === "teacher" ? "/prof/espace" : "/mes-cours";
  const spaceLabel = user?.role === "teacher" ? "Ouvrir mon espace prof" : "Ouvrir mon espace parent";

  return (
    <div className="role-page">
      <section className="role-hero">
        <div className="container">
          <div className="role-head">
            <p className="eyebrow">
              <span className="eyebrow-dot" />
              Cours Toulousains · Toulouse
            </p>
            <h1>
              Cours particuliers à Toulouse, <em>pas chers.</em>
            </h1>
            <p className="role-lead">
              Vous êtes client ou prof ? Côté client, trouvez le bon professeur particulier à Toulouse et réservez un
              cours d&apos;une heure pour {PRICE_LABEL}, à domicile ou en visio. Côté prof, créez votre fiche et recevez
              vos premiers élèves.
            </p>
            {user ? (
              <div className="role-connected">
                <span>
                  Vous êtes connecté(e) en tant que {user.firstName}.
                </span>
                <Link href={spaceHref} className="btn btn-dark btn-sm">
                  {spaceLabel}
                  <ArrowRight size={16} />
                </Link>
              </div>
            ) : null}
          </div>

          <div className="role-grid">
            <Link href="/clients" className="role-card role-card-client">
              <div className="role-card-top">
                <span className="role-tag role-tag-client">Client</span>
                <span className="role-audience">Parent ou élève</span>
              </div>
              <div className="role-card-body">
                <h2>
                  Je cherche <em>un prof.</em>
                </h2>
                <p>
                  Choisissez votre professeur, consultez son emploi du temps et réservez un cours d&apos;une heure pour{" "}
                  {PRICE_LABEL}.
                </p>
                <ul className="role-points">
                  <li>
                    <Check size={15} /> Des profs à Toulouse, à domicile ou en visio
                  </li>
                  <li>
                    <Check size={15} /> Des créneaux libres sur 14 jours
                  </li>
                  <li>
                    <Check size={15} /> Un cours d&apos;une heure à {PRICE_LABEL}, sans abonnement
                  </li>
                </ul>
              </div>
              <div className="role-visual role-visual-client" aria-hidden="true">
                <div className="role-faces">
                  <span>
                    <Check size={24} />
                  </span>
                  <span>
                    <GraduationCap size={24} />
                  </span>
                  <span>
                    <CalendarIcon size={24} />
                  </span>
                </div>
                <span className="role-visual-note">
                  <Check size={16} /> Profils vérifiés avant publication
                </span>
              </div>
              <span className="role-cta">
                Entrer dans l&apos;espace client
                <span className="role-arrow">
                  <ArrowRight size={19} />
                </span>
              </span>
            </Link>

            <Link href="/prof" className="role-card role-card-prof">
              <div className="role-card-top">
                <span className="role-tag role-tag-prof">Prof</span>
                <span className="role-audience">Professeur particulier</span>
              </div>
              <div className="role-card-body">
                <h2>
                  Je donne <em>des cours.</em>
                </h2>
                <p>
                  Créez votre fiche étape par étape : CV, emploi du temps, professions et email. Activez vos
                  notifications pour être prévenu dès qu&apos;un client réserve.
                </p>
              </div>
              <div className="role-visual role-visual-prof" aria-hidden="true">
                <div className="role-flow">
                  <span className="role-flow-step is-done">
                    <FileText size={14} /> CV
                  </span>
                  <span className="role-flow-step is-done">
                    <CalendarIcon size={14} /> Emploi du temps
                  </span>
                  <span className="role-flow-step is-done">
                    <GraduationCap size={14} /> Professions
                  </span>
                  <span className="role-flow-step is-done">
                    <Mail size={14} /> Email
                  </span>
                  <span className="role-flow-step is-live">
                    <Bell size={14} /> Notifications activées
                  </span>
                </div>
                <span className="role-notif">
                  <span className="role-notif-icon">
                    <Bell size={16} />
                  </span>
                  <span>
                    <strong>Nouveau client</strong>
                    <small>Claire a réservé un cours jeudi, 17h00</small>
                  </span>
                </span>
              </div>
              <span className="role-cta">
                Créer ma fiche prof
                <span className="role-arrow">
                  <ArrowRight size={19} />
                </span>
              </span>
            </Link>
          </div>

          <p className="role-switch-note">
            Vous êtes professeur et avez déjà un compte ?{" "}
            <Link href="/prof/connexion">Se connecter à l&apos;espace prof</Link>
          </p>

          <section className="role-seo" aria-labelledby="cours-particuliers-toulouse">
            <div className="role-seo-card">
              <p className="eyebrow">Cours particuliers à Toulouse</p>
              <h2 id="cours-particuliers-toulouse">
                Cours particuliers pas cher à Toulouse : <em>{PRICE_LABEL} l&apos;heure</em>
              </h2>
              <p>
                Cours Toulousains propose des cours particuliers pas chers aux familles toulousaines : un cours
                d&apos;une heure en tête-à-tête coûte {PRICE_LABEL} tout compris, sans abonnement ni frais de dossier.
                Chaque professeur est vérifié par notre équipe avant d&apos;être proposé aux parents.
              </p>
              <p>
                Les cours ont lieu à domicile à Toulouse ou en visio, selon le professeur choisi. Les élèves du
                primaire, du collège et du lycée peuvent prendre des cours de mathématiques, de physique-chimie, de
                français, d&apos;anglais, de SVT, d&apos;histoire-géographie ou d&apos;aide aux devoirs.
              </p>
              <div className="role-cours-links">
                <h3>Cours particuliers par matière et par niveau</h3>
                <ul className="cours-chip-list">
                  <li>
                    <Link href="/cours-particuliers" className="cours-chip is-strong">
                      Tous les cours particuliers
                    </Link>
                  </li>
                  {COURS_ALL.map((landing) => (
                    <li key={landing.slug}>
                      <Link href={coursPath(landing)} className="cours-chip">
                        {landing.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="role-seo-actions">
                <Link href="/clients#professeurs" className="btn btn-primary">
                  Voir les professeurs
                  <ArrowRight size={17} />
                </Link>
                <Link href="/clients#tarif" className="btn btn-ghost">
                  Découvrir le tarif de {PRICE_LABEL}
                </Link>
              </div>
            </div>
          </section>
        </div>
        <div className="role-ticker">
          <SubjectTicker />
        </div>
      </section>
    </div>
  );
}
