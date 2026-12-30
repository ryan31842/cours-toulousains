import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "@/components/Icons";
import { CONTACT_EMAIL } from "@/lib/constants";
import { SITE_NAME, socialMetadata } from "@/lib/seo";

const PRIVACY_PATH = "/politique-de-confidentialite";
const PRIVACY_TITLE = "Politique de confidentialité";
const PRIVACY_DESCRIPTION =
  "Politique de confidentialité de Cours Toulousains : données collectées, utilisations, cookies, durées de conservation et droits (accès, rectification, suppression).";
const UPDATED_LABEL = "28 décembre 2026";

// Page statique, régénérée au plus tard toutes les heures.
export const revalidate = 3600;

export const metadata: Metadata = {
  title: PRIVACY_TITLE,
  description: PRIVACY_DESCRIPTION,
  alternates: { canonical: PRIVACY_PATH },
  ...socialMetadata({ title: `${PRIVACY_TITLE} · ${SITE_NAME}`, description: PRIVACY_DESCRIPTION, path: PRIVACY_PATH }),
};

const SECTIONS = [
  { id: "responsable", title: "Responsable du traitement" },
  { id: "donnees", title: "Données collectées" },
  { id: "finalites", title: "Pourquoi nous les utilisons" },
  { id: "destinataires", title: "Qui peut les voir" },
  { id: "prestataires", title: "Paiement et prestataires" },
  { id: "cookies", title: "Cookies et mesure des visites" },
  { id: "durees", title: "Durées de conservation" },
  { id: "droits", title: "Vos droits" },
  { id: "securite", title: "Sécurité" },
  { id: "mineurs", title: "Mineurs" },
  { id: "modifications", title: "Modifications et contact" },
] as const;

export default function PolitiqueDeConfidentialitePage() {
  const contactLink = <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>;

  return (
    <div className="legal-page">
      <div className="container">
        <nav className="breadcrumb" aria-label="Fil d'Ariane">
          <Link href="/">Accueil</Link>
          <ChevronRight size={14} />
          <span>Politique de confidentialité</span>
        </nav>

        <header className="legal-hero">
          <p className="eyebrow">
            <span className="eyebrow-dot" />
            {SITE_NAME}
          </p>
          <h1>
            Politique de <em>confidentialité.</em>
          </h1>
          <p className="legal-lead">
            Cette politique explique quelles données personnelles {SITE_NAME} collecte, pourquoi, combien de temps
            elle les garde et comment exercer vos droits. Elle complète nos{" "}
            <Link href="/conditions-generales">conditions générales</Link>.
          </p>
          <p className="legal-updated">Dernière mise à jour : {UPDATED_LABEL}</p>
        </header>

        <div className="legal-layout">
          <aside className="legal-toc" aria-label="Sommaire de la politique de confidentialité">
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
            {/* À compléter quand elles seront connues : identité juridique de l'éditeur (nom, statut, SIREN). */}
            <article className="legal-article" id="responsable">
              <h2>
                <span className="legal-num">1.</span> Responsable du traitement
              </h2>
              <p>
                Le responsable des données personnelles est {SITE_NAME}, à Toulouse (Haute-Garonne).
              </p>
              <p>
                Pour toute question sur vos données : {contactLink}.
              </p>
            </article>

            <article className="legal-article" id="donnees">
              <h2>
                <span className="legal-num">2.</span> Données collectées
              </h2>
              <ul className="legal-list">
                <li>
                  <strong>Compte parent :</strong> nom, prénom, adresse e-mail, mot de passe (chiffré) et date de
                  création du compte.
                </li>
                <li>
                  <strong>Compte professeur :</strong> nom, prénom, adresse e-mail, mot de passe (chiffré), photo,
                  CV, matières, niveaux, quartiers, diplômes, expérience, présentation, disponibilités et, s&apos;il
                  le renseigne, son RIB (titulaire du compte, IBAN, BIC) pour verser la rémunération.
                </li>
                <li>
                  <strong>Réservations :</strong> professeur choisi, date et heure du cours, montant, statut et
                  référence du paiement.
                </li>
                <li>
                  <strong>Visites du site :</strong> pages vues, date et heure, site d&apos;où vous venez (moteur de
                  recherche, site externe ou accès direct), adresse IP, ville et pays estimés à partir de cette
                  adresse, type d&apos;appareil, système et version, modèle quand le navigateur le donne (par exemple
                  sur Android), taille de l&apos;écran, navigateur, et un identifiant anonyme gardé dans votre
                  navigateur.
                </li>
              </ul>
              <p>
                Nous ne demandons pas le nom ni les coordonnées de l&apos;élève. Le formulaire de réservation ne
                contient aucune information sur l&apos;enfant.
              </p>
            </article>

            <article className="legal-article" id="finalites">
              <h2>
                <span className="legal-num">3.</span> Pourquoi nous les utilisons
              </h2>
              <ul className="legal-list">
                <li>
                  <strong>Compte et réservations (contrat) :</strong> créer votre compte, afficher les professeurs,
                  enregistrer et confirmer les cours, prévenir le professeur quand un cours est réservé et payé.
                </li>
                <li>
                  <strong>Paiement (contrat, obligations comptables) :</strong> encaisser le prix du cours, verser
                  sa rémunération au professeur grâce à son RIB et garder les justificatifs de paiement.
                </li>
                <li>
                  <strong>Vérification des professeurs (contrat, intérêt légitime) :</strong> contrôler les fiches
                  avant leur publication.
                </li>
                <li>
                  <strong>Mesure des visites (intérêt légitime) :</strong> compter les visiteurs, savoir d&apos;où
                  ils viennent (moteur de recherche, site externe ou accès direct) et afficher la fréquentation dans
                  l&apos;administration, sans publicité ni profilage publicitaire.
                </li>
                <li>
                  <strong>Sécurité (intérêt légitime) :</strong> protéger les comptes et le site contre les usages
                  abusifs.
                </li>
              </ul>
            </article>

            <article className="legal-article" id="destinataires">
              <h2>
                <span className="legal-num">4.</span> Qui peut les voir
              </h2>
              <ul className="legal-list">
                <li>
                  <strong>L&apos;administration de {SITE_NAME} :</strong> pour vérifier les fiches professeurs,
                  gérer les réservations, verser la rémunération des professeurs (leur RIB n&apos;est visible que par
                  eux et par l&apos;administration) et consulter les statistiques de visite (provenance, adresse IP,
                  ville).
                </li>
                <li>
                  <strong>Le professeur concerné :</strong> voit le nom du client et le créneau réservé dans sa
                  notification de réservation.
                </li>
                <li>
                  <strong>Nos prestataires techniques :</strong> Vercel (hébergement), Turso (base de données),
                  Stripe (paiement) et Brevo (envoi des e-mails), chacun pour ce qui le concerne.
                </li>
              </ul>
              <p>Nous ne vendons ni ne louons vos données. Nous n&apos;envoyons aucune publicité.</p>
            </article>

            <article className="legal-article" id="prestataires">
              <h2>
                <span className="legal-num">5.</span> Paiement et prestataires
              </h2>
              <p>
                Le paiement est traité par Stripe. Les données de votre carte bancaire sont saisies sur la page
                sécurisée de Stripe : {SITE_NAME} ne les reçoit pas et ne les conserve pas. Stripe reçoit votre
                adresse e-mail et le montant du cours.
              </p>
              <p>
                Les e-mails de confirmation et l&apos;alerte de nouveau paiement sont envoyés par Brevo, notre
                prestataire d&apos;envoi d&apos;e-mails. Brevo reçoit le nom et l&apos;adresse e-mail du destinataire,
                ainsi que le contenu du message.
              </p>
              <p>
                Le site est hébergé par Vercel Inc. (440 N Barranca Ave #4133, Covina, CA 91723, États-Unis). La base
                de données est gérée par Turso (Chiselstrike Inc., États-Unis). Comme tout site web, nos serveurs
                reçoivent votre adresse IP pour afficher les pages. Pour les statistiques de visite, elle est
                enregistrée dans notre base de données avec la ville et le pays estimés par Vercel à partir de cette
                adresse.
              </p>
              <p>
                Ces prestataires peuvent traiter des données en dehors de l&apos;Union européenne, notamment aux
                États-Unis. Ces transferts sont encadrés par les garanties prévues dans leurs contrats, dont les
                clauses types de protection des données de la Commission européenne.
              </p>
            </article>

            <article className="legal-article" id="cookies">
              <h2>
                <span className="legal-num">6.</span> Cookies et mesure des visites
              </h2>
              <p>
                Le site n&apos;utilise aucun cookie publicitaire, aucun outil de suivi de réseaux sociaux et aucun
                outil de statistiques tiers. Voici les seuls éléments enregistrés dans votre navigateur :
              </p>
              <ul className="legal-list">
                <li>
                  <strong>cdc_session :</strong> cookie de connexion. Il garde votre session ouverte 30 jours au
                  maximum et disparaît à la déconnexion.
                </li>
                <li>
                  <strong>cdc_admin :</strong> cookie de connexion de l&apos;administration, réservé à
                  l&apos;éditeur du site.
                </li>
                <li>
                  <strong>cdc_visitor :</strong> identifiant aléatoire gardé dans le stockage local du navigateur,
                  pour compter un visiteur une fois par jour. Il ne contient ni nom ni adresse e-mail.
                </li>
                <li>
                  <strong>cdc_ref :</strong> information gardée dans le stockage de session du navigateur (effacée à
                  la fermeture de l&apos;onglet), qui retient le site d&apos;où vous venez pendant votre visite.
                </li>
              </ul>
              <p>Vous pouvez effacer l&apos;identifiant de visite en vidant les données du site dans votre navigateur.</p>
            </article>

            <article className="legal-article" id="durees">
              <h2>
                <span className="legal-num">7.</span> Durées de conservation
              </h2>
              <ul className="legal-list">
                <li>
                  <strong>Compte parent ou professeur :</strong> gardé tant que le compte est actif. Il est supprimé,
                  avec la fiche professeur, les réservations et les notifications associées, quand vous en faites la
                  demande.
                </li>
                <li>
                  <strong>Session de connexion :</strong> 30 jours au maximum, puis supprimée à la déconnexion.
                </li>
                <li>
                  <strong>Statistiques de visite :</strong> le détail (page vue, provenance, adresse IP, ville et
                  pays, appareil, système, modèle et taille d&apos;écran) est gardé 12 mois, puis supprimé
                  automatiquement. Les totaux par jour et
                  l&apos;identifiant anonyme servent à suivre l&apos;audience du site dans le temps. Vous pouvez
                  effacer l&apos;identifiant à tout moment depuis votre navigateur.
                </li>
              </ul>
            </article>

            <article className="legal-article" id="droits">
              <h2>
                <span className="legal-num">8.</span> Vos droits
              </h2>
              <p>
                Vous pouvez à tout moment demander l&apos;accès à vos données, leur correction, leur effacement, la
                limitation de leur usage, ou vous opposer à leur traitement. Vous pouvez aussi demander une copie de
                vos données dans un format lisible (portabilité).
              </p>
              <p>
                Pour exercer ces droits, écrivez à {contactLink}. Nous répondons sous 1 mois. Nous pouvons vous
                demander une preuve d&apos;identité.
              </p>
              <p>
                Si vous n&apos;êtes pas satisfait de notre réponse, vous pouvez déposer une réclamation auprès de la
                CNIL : 3 place de Fontenoy, TSA 80715, 75334 Paris Cedex 07, ou sur{" "}
                <a href="https://www.cnil.fr" target="_blank" rel="noopener noreferrer">
                  cnil.fr
                </a>
                .
              </p>
            </article>

            <article className="legal-article" id="securite">
              <h2>
                <span className="legal-num">9.</span> Sécurité
              </h2>
              <p>
                Le site utilise une connexion sécurisée (HTTPS). Les mots de passe sont chiffrés et ne sont jamais
                lisibles dans la base de données. L&apos;accès à l&apos;administration est protégé par mot de passe.
                Les paiements passent par Stripe.
              </p>
              <p>
                Aucun système n&apos;est parfaitement sûr. En cas d&apos;incident touchant vos données, nous vous
                prévenons si la loi l&apos;exige.
              </p>
            </article>

            <article className="legal-article" id="mineurs">
              <h2>
                <span className="legal-num">10.</span> Mineurs
              </h2>
              <p>
                Le site est destiné aux adultes : un parent ou un représentant légal crée le compte et réserve les
                cours pour son enfant. Un mineur ne doit pas créer de compte seul. Nous ne collectons aucune
                information sur l&apos;élève.
              </p>
            </article>

            <article className="legal-article" id="modifications">
              <h2>
                <span className="legal-num">11.</span> Modifications et contact
              </h2>
              <p>
                Cette politique peut changer. La date de dernière mise à jour est indiquée en haut de la page. Pour
                toute question sur vos données : {contactLink}.
              </p>
              <p>
                Voir aussi nos <Link href="/conditions-generales">conditions générales</Link>.
              </p>
            </article>
          </div>
        </div>
      </div>
    </div>
  );
}
