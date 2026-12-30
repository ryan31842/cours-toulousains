import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "@/components/Icons";
import { CONTACT_EMAIL, PRICE_LABEL, TEACHER_PAY_LABEL } from "@/lib/constants";
import { SITE_NAME, socialMetadata } from "@/lib/seo";

const LEGAL_PATH = "/conditions-generales";
const LEGAL_TITLE = "Conditions générales";
const LEGAL_DESCRIPTION =
  "Conditions générales d'utilisation et de vente de Cours Toulousains : réservation, paiement, annulation, professeurs et données personnelles.";
const UPDATED_LABEL = "28 décembre 2026";

// Page statique, régénérée au plus tard toutes les heures.
export const revalidate = 3600;

export const metadata: Metadata = {
  title: LEGAL_TITLE,
  description: LEGAL_DESCRIPTION,
  alternates: { canonical: LEGAL_PATH },
  ...socialMetadata({ title: `${LEGAL_TITLE} · ${SITE_NAME}`, description: LEGAL_DESCRIPTION, path: LEGAL_PATH }),
};

const SECTIONS = [
  { id: "editeur", title: "Éditeur du site" },
  { id: "objet", title: "Objet du site" },
  { id: "comptes", title: "Comptes parent et professeur" },
  { id: "reservation", title: "Réservation et paiement" },
  { id: "annulation", title: "Annulation et remboursement" },
  { id: "retractation", title: "Droit de rétractation" },
  { id: "professeurs", title: "Professeurs" },
  { id: "responsabilites", title: "Responsabilités" },
  { id: "donnees", title: "Données personnelles" },
  { id: "propriete", title: "Propriété intellectuelle" },
  { id: "modification", title: "Modification des conditions" },
  { id: "litiges", title: "Réclamations et litiges" },
] as const;

export default function ConditionsGeneralesPage() {
  const contactLink = (
    <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
  );

  return (
    <div className="legal-page">
      <div className="container">
        <nav className="breadcrumb" aria-label="Fil d'Ariane">
          <Link href="/">Accueil</Link>
          <ChevronRight size={14} />
          <span>Conditions générales</span>
        </nav>

        <header className="legal-hero">
          <p className="eyebrow">
            <span className="eyebrow-dot" />
            {SITE_NAME}
          </p>
          <h1>
            Conditions générales <em>d&apos;utilisation et de vente.</em>
          </h1>
          <p className="legal-lead">
            Ces conditions régissent l&apos;utilisation du site {SITE_NAME} et la réservation de cours particuliers.
            En créant un compte ou en réservant un cours, vous les acceptez.
          </p>
          <p className="legal-updated">Dernière mise à jour : {UPDATED_LABEL}</p>
        </header>

        <div className="legal-layout">
          <aside className="legal-toc" aria-label="Sommaire des conditions générales">
            <h2>Sommaire</h2>
            <ol>
              {SECTIONS.map((section, index) => (
                <li key={section.id}>
                  <a href={`#${section.id}`}>
                    <span>{index + 1}.</span> {section.title}
                  </a>
                </li>
              ))}
            </ol>
          </aside>

          <div className="legal-card">
            {/* À compléter quand elles seront connues : identité juridique de l'éditeur (nom, statut, SIREN) et médiateur de la consommation. */}
            <article className="legal-article" id="editeur">
              <h2>
                <span className="legal-num">1.</span> Éditeur du site
              </h2>
              <p>
                Le site {SITE_NAME} est édité sous le nom commercial {SITE_NAME}, à Toulouse (Haute-Garonne).
              </p>
              <p>Contact : {contactLink}.</p>
              <p>
                Hébergement : Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis (
                <a href="https://vercel.com" target="_blank" rel="noopener noreferrer">
                  vercel.com
                </a>
                ).
              </p>
            </article>

            <article className="legal-article" id="objet">
              <h2>
                <span className="legal-num">2.</span> Objet du site
              </h2>
              <p>
                {SITE_NAME} met en relation des familles et des professeurs particuliers pour des cours d&apos;une
                heure, à domicile à Toulouse ou en visioconférence. Le site permet de consulter les fiches des
                professeurs, de voir leurs créneaux libres et de réserver un cours.
              </p>
              <p>
                {SITE_NAME} n&apos;est pas un établissement scolaire. Les cours sont assurés par des professeurs
                indépendants.
              </p>
            </article>

            <article className="legal-article" id="comptes">
              <h2>
                <span className="legal-num">3.</span> Comptes parent et professeur
              </h2>
              <p>
                La création d&apos;un compte est gratuite. Le compte parent sert à réserver et suivre les cours. Le
                compte professeur sert à créer et gérer sa fiche.
              </p>
              <p>
                Vous vous engagez à donner des informations exactes et à garder votre mot de passe secret. Vous êtes
                responsable des actions faites depuis votre compte.
              </p>
              <p>Pour supprimer votre compte, écrivez à {contactLink}.</p>
            </article>

            <article className="legal-article" id="reservation">
              <h2>
                <span className="legal-num">4.</span> Réservation et paiement
              </h2>
              <p>
                Chaque professeur publie ses créneaux libres sur les 14 prochains jours. Un cours dure 60 minutes et
                coûte {PRICE_LABEL} TTC, sans abonnement ni frais de dossier. Le tarif est le même pour tous les
                professeurs.
              </p>
              <p>
                Le paiement se fait en ligne par carte bancaire, avec notre prestataire de paiement sécurisé Stripe.
                Un créneau choisi reste bloqué le temps du paiement. Le cours est confirmé dès que le paiement est
                accepté. Vous retrouvez votre réservation dans « Mes cours ».
              </p>
            </article>

            <article className="legal-article" id="annulation">
              <h2>
                <span className="legal-num">5.</span> Annulation et remboursement
              </h2>
              <p>
                Si la famille annule au moins 24 h avant le début du cours, le cours est remboursé intégralement. Il
                suffit d&apos;écrire à {contactLink}.
              </p>
              <p>
                Si la famille annule moins de 24 h avant, ou si l&apos;élève est absent, le cours reste dû. Une
                exception s&apos;applique en cas de force majeure (maladie, accident) ou si le professeur accepte de
                reporter le cours.
              </p>
              <p>
                Si le professeur annule ou ne vient pas, la famille choisit entre un remboursement intégral et un
                report à une nouvelle date.
              </p>
              <p>Un retard ne prolonge pas le cours au-delà de l&apos;heure réservée.</p>
            </article>

            <article className="legal-article" id="retractation">
              <h2>
                <span className="legal-num">6.</span> Droit de rétractation
              </h2>
              <p>
                Si vous êtes un consommateur, la loi vous donne 14 jours pour vous rétracter après une réservation à
                distance, sans avoir à justifier votre choix. Pour l&apos;exercer, écrivez à {contactLink}.
              </p>
              <p>
                Si le cours a déjà eu lieu dans ce délai, avec votre accord, le remboursement ne s&apos;applique plus.
                Si vous vous rétractez avant le cours, il est remboursé intégralement.
              </p>
            </article>

            <article className="legal-article" id="professeurs">
              <h2>
                <span className="legal-num">7.</span> Professeurs
              </h2>
              <p>
                Chaque fiche professeur est vérifiée par {SITE_NAME} avant sa publication. La validation ne garantit
                pas un résultat scolaire.
              </p>
              <p>
                Le professeur est indépendant. Il perçoit {TEACHER_PAY_LABEL} pour chaque heure enseignée lors
                d&apos;un cours réservé et payé sur le site.
              </p>
              <p>
                Pour recevoir sa rémunération, le professeur peut communiquer son RIB (titulaire du compte, IBAN et
                BIC) facultativement lors de son inscription, ou plus tard depuis son espace prof. Ce RIB reste privé :
                il n&apos;est jamais affiché sur sa fiche publique.
              </p>
              <p>
                Le professeur s&apos;engage à préparer et assurer les cours réservés, à être ponctuel, à respecter
                l&apos;élève et sa famille, et à prévenir {SITE_NAME} au plus tôt s&apos;il ne peut pas assurer un
                cours.
              </p>
              <p>{SITE_NAME} peut retirer une fiche si le professeur ne respecte pas ces engagements.</p>
            </article>

            <article className="legal-article" id="responsabilites">
              <h2>
                <span className="legal-num">8.</span> Responsabilités
              </h2>
              <p>
                {SITE_NAME} met en relation les familles et les professeurs. Le contenu et le déroulement du cours
                relèvent de la responsabilité du professeur.
              </p>
              <p>
                À domicile, la famille veille à ce que le cours se déroule dans un espace de travail sûr et adapté.
                Les parents restent responsables de leur enfant avant et après le cours.
              </p>
              <p>
                En visio, une connexion internet est nécessaire. En cas de problème technique, la famille et le
                professeur peuvent s&apos;entendre pour prolonger ou reporter le cours.
              </p>
              <p>
                {SITE_NAME} ne peut pas garantir que le site sera toujours disponible : il peut être interrompu pour
                maintenance ou en cas d&apos;incident technique.
              </p>
            </article>

            <article className="legal-article" id="donnees">
              <h2>
                <span className="legal-num">9.</span> Données personnelles
              </h2>
              <p>
                Les informations transmises (nom, prénom, adresse e-mail, réservations, fiche professeur et, pour
                les professeurs, RIB) servent à créer votre compte, gérer les réservations, verser la rémunération
                des professeurs et vous contacter au sujet des cours. Les paiements sont
                traités par Stripe. {SITE_NAME} ne conserve pas les numéros de carte bancaire.
              </p>
              <p>
                Un cookie de connexion garde votre session ouverte. Pour compter les visiteurs du site, un identifiant
                anonyme est gardé dans votre navigateur. Il ne sert à aucune publicité.
              </p>
              <p>Vous pouvez demander l&apos;accès, la correction ou la suppression de vos données à {contactLink}.</p>
              <p>
                Voir notre <Link href="/politique-de-confidentialite">politique de confidentialité</Link> pour le
                détail des données, des durées et de vos droits.
              </p>
            </article>

            <article className="legal-article" id="propriete">
              <h2>
                <span className="legal-num">10.</span> Propriété intellectuelle
              </h2>
              <p>
                Le nom {SITE_NAME}, le logo, les textes et les éléments du site sont la propriété de leur éditeur.
                Toute reproduction sans autorisation est interdite.
              </p>
              <p>
                Le professeur autorise {SITE_NAME} à publier sa photo, son CV et ses informations professionnelles sur
                sa fiche publique. Il garantit avoir le droit de les utiliser.
              </p>
            </article>

            <article className="legal-article" id="modification">
              <h2>
                <span className="legal-num">11.</span> Modification des conditions
              </h2>
              <p>
                {SITE_NAME} peut modifier ces conditions à tout moment. La version applicable est celle en ligne au
                moment de la réservation. Une modification ne change pas les conditions d&apos;un cours déjà réservé.
              </p>
            </article>

            <article className="legal-article" id="litiges">
              <h2>
                <span className="legal-num">12.</span> Réclamations et litiges
              </h2>
              <p>Pour toute réclamation, écrivez à {contactLink}. Nous répondons sous 24 h ouvrées.</p>
              <p>
                En tant que consommateur, vous pouvez recourir gratuitement à un médiateur de la consommation si nous
                ne trouvons pas d&apos;accord, ou saisir les tribunaux compétents. Le présent contrat est soumis au
                droit français.
              </p>
            </article>
          </div>
        </div>
      </div>
    </div>
  );
}
