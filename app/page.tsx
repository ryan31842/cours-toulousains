import type { Metadata } from "next";
import Image from "next/image";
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
import { socialMetadata } from "@/lib/seo";

const HOME_TITLE = "Cours Toulousains — Cours particuliers à Toulouse, 25 € l'heure";
const HOME_DESCRIPTION =
  "Cours Toulousains à Toulouse : choisissez votre professeur particulier, consultez ses créneaux et réservez un cours d'une heure pour 25 €. Les professeurs créent leur fiche et reçoivent leurs premiers élèves.";

export const metadata: Metadata = {
  title: { absolute: HOME_TITLE },
  description: HOME_DESCRIPTION,
  alternates: { canonical: "/" },
  ...socialMetadata({ title: HOME_TITLE, description: HOME_DESCRIPTION, path: "/" }),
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
              Vous êtes <em>client</em> ou <em>prof</em> ?
            </h1>
            <p className="role-lead">
              Choisissez votre espace. Côté client, vous trouvez le bon professeur en quelques clics. Côté prof, vous
              créez votre fiche et recevez vos premiers élèves.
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
                    <Image src="/profs/camille.jpg" alt="" fill sizes="92px" />
                  </span>
                  <span>
                    <Image src="/profs/thomas.jpg" alt="" fill sizes="92px" />
                  </span>
                  <span>
                    <Image src="/profs/sofia.jpg" alt="" fill sizes="92px" />
                  </span>
                </div>
                <span className="role-visual-note">
                  <CalendarIcon size={16} /> Prochain créneau : jeudi, 17h00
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
        </div>
        <div className="role-ticker">
          <SubjectTicker />
        </div>
      </section>
    </div>
  );
}
