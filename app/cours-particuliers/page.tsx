import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import { ArrowRight, CalendarIcon, Check, ChevronRight, CreditCard, Sparkles } from "@/components/Icons";
import { PRICE_LABEL } from "@/lib/constants";
import {
  COURS_HUB_DESCRIPTION,
  COURS_HUB_FAQS,
  COURS_HUB_PATH,
  COURS_HUB_TITLE,
  COURS_MATIERES,
  COURS_NIVEAUX,
  coursPath,
} from "@/lib/cours";
import { breadcrumbJsonLd, faqJsonLd, getSiteOrigin, socialMetadata } from "@/lib/seo";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: { absolute: COURS_HUB_TITLE },
  description: COURS_HUB_DESCRIPTION,
  alternates: { canonical: COURS_HUB_PATH },
  ...socialMetadata({ title: COURS_HUB_TITLE, description: COURS_HUB_DESCRIPTION, path: COURS_HUB_PATH }),
};

const STEPS = [
  {
    number: "01",
    title: "Choisissez votre professeur",
    text: "Parcourez les fiches vérifiées : matière principale, niveaux, quartiers, formats et emplois du temps.",
    icon: <Sparkles size={22} />,
  },
  {
    number: "02",
    title: "Sélectionnez un créneau",
    text: "Chaque professeur affiche ses disponibilités sur les 14 prochains jours. Les créneaux libres sont en violet.",
    icon: <CalendarIcon size={22} />,
  },
  {
    number: "03",
    title: `Réservez et payez ${PRICE_LABEL}`,
    text: "Créez votre compte parent, choisissez l'heure et réglez en ligne. Votre cours est immédiatement confirmé.",
    icon: <CreditCard size={22} />,
  },
];

const QUARTIERS = [
  "Capitole",
  "Carmes",
  "Saint-Cyprien",
  "Minimes",
  "Croix-Daurade",
  "Rangueil",
  "Jolimont",
  "Purpan",
  "Borderouge",
  "Saint-Michel",
];

export default async function CoursParticuliersPage() {
  const origin = await getSiteOrigin();

  return (
    <div className="cours-page">
      <JsonLd data={faqJsonLd(COURS_HUB_FAQS)} />
      <JsonLd
        data={breadcrumbJsonLd(origin, [
          { name: "Accueil", path: "/" },
          { name: "Cours particuliers", path: COURS_HUB_PATH },
        ])}
      />

      <section className="cours-hero">
        <div className="container">
          <nav className="breadcrumb" aria-label="Fil d'Ariane">
            <Link href="/">Accueil</Link>
            <ChevronRight size={14} />
            <span>Cours particuliers</span>
          </nav>
          <div className="cours-hero-grid">
            <div className="cours-hero-copy">
              <p className="eyebrow">
                <span className="eyebrow-dot" />
                Cours Toulousains · Toulouse
              </p>
              <h1>
                Cours particuliers à Toulouse, <em>pas chers</em> et pour tous les niveaux.
              </h1>
              <p className="cours-lead">
                Cours Toulousains réunit des professeurs particuliers vérifiés à Toulouse pour le primaire, le collège
                et le lycée. Un cours d&apos;une heure coûte {PRICE_LABEL} tout compris, sans abonnement, à domicile ou
                en visio.
              </p>
              <div className="cours-actions">
                <Link href="/clients#professeurs" className="btn btn-primary btn-lg">
                  Voir les professeurs
                  <ArrowRight size={19} />
                </Link>
                <Link href="/prof" className="btn btn-ghost btn-lg">
                  Devenir professeur
                </Link>
              </div>
              <ul className="cours-points">
                <li>
                  <Check size={16} /> Professeurs vérifiés avant publication
                </li>
                <li>
                  <Check size={16} /> Toutes les matières principales
                </li>
                <li>
                  <Check size={16} /> {PRICE_LABEL} l&apos;heure, sans frais cachés
                </li>
                <li>
                  <Check size={16} /> À domicile à Toulouse ou en visio
                </li>
              </ul>
            </div>

            <aside className="cours-price-card" id="tarif" aria-label={`Tarif d'un cours particulier : ${PRICE_LABEL} l'heure`}>
              <span className="cours-price-badge">
                <Sparkles size={16} /> Tarif unique
              </span>
              <strong>{PRICE_LABEL}</strong>
              <span>l&apos;heure, tout compris</span>
              <ul className="cours-price-list">
                <li>
                  <Check size={15} /> Cours particulier d&apos;une heure en tête-à-tête
                </li>
                <li>
                  <Check size={15} /> Sans abonnement ni frais de dossier
                </li>
                <li>
                  <Check size={15} /> Paiement en ligne unique et sécurisé
                </li>
                <li>
                  <Check size={15} /> Annulation gratuite jusqu&apos;à 24 h avant le cours
                </li>
              </ul>
              <Link href="/clients#tarif" className="cours-price-link">
                Voir ce qui est inclus <ArrowRight size={15} />
              </Link>
            </aside>
          </div>
        </div>
      </section>

      <section className="cours-section" id="matieres">
        <div className="container">
          <div className="cours-section-head">
            <p className="eyebrow">Cours par matière</p>
            <h2>
              Quelle matière voulez-vous <em>travailler ?</em>
            </h2>
            <p>
              Du calcul aux langues vivantes, choisissez la matière qui correspond au besoin de l&apos;élève. Chaque
              page détaille les niveaux, la méthode et les questions fréquentes.
            </p>
          </div>
          <div className="cours-card-grid">
            {COURS_MATIERES.map((landing) => (
              <Link key={landing.slug} href={coursPath(landing)} className="cours-card">
                <span className="cours-card-tag">Matière</span>
                <h3>{landing.name}</h3>
                <p>{landing.cardText}</p>
                <span className="cours-card-link">
                  Voir les cours <ArrowRight size={16} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="cours-section is-alt" id="niveaux">
        <div className="container">
          <div className="cours-section-head">
            <p className="eyebrow">Cours par niveau</p>
            <h2>
              Un professeur pour chaque <em>étape scolaire.</em>
            </h2>
            <p>
              Du primaire au lycée, les cours particuliers s&apos;adaptent au rythme et aux objectifs de l&apos;élève.
            </p>
          </div>
          <div className="cours-card-grid">
            {COURS_NIVEAUX.map((landing) => (
              <Link key={landing.slug} href={coursPath(landing)} className="cours-card">
                <span className="cours-card-tag">Niveau</span>
                <h3>{landing.name}</h3>
                <p>{landing.cardText}</p>
                <span className="cours-card-link">
                  Voir les cours <ArrowRight size={16} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section how-section" id="fonctionnement">
        <div className="container">
          <div className="how-head">
            <div>
              <p className="eyebrow eyebrow-light">Comment ça marche</p>
              <h2>
                Un cours réservé en <em>trois clics.</em>
              </h2>
            </div>
            <p className="how-lead">
              Pas de devis, pas d&apos;appel à passer, pas d&apos;abonnement. Vous voyez les profils, les créneaux et le
              prix. Vous choisissez.
            </p>
          </div>
          <ol className="how-grid">
            {STEPS.map((step) => (
              <li className="how-step" key={step.number}>
                <div className="how-step-top">
                  <span className="how-number">{step.number}</span>
                  <span className="how-icon">{step.icon}</span>
                </div>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
          <div className="how-cta">
            <Link href="/clients#professeurs" className="btn btn-light btn-lg">
              Choisir mon professeur
              <ArrowRight size={19} />
            </Link>
            <span>Compte parent gratuit · Paiement unique de {PRICE_LABEL}</span>
          </div>
        </div>
      </section>

      <section className="cours-section" id="domicile-visio">
        <div className="container">
          <div className="cours-section-head">
            <p className="eyebrow">Formats des cours</p>
            <h2>
              À domicile à Toulouse ou <em>en visio.</em>
            </h2>
            <p>
              Chaque professeur indique les formats qu&apos;il propose. Vous choisissez celui qui convient à votre
              emploi du temps.
            </p>
          </div>
          <div className="cours-mode-grid">
            <div className="cours-mode-card">
              <span className="cours-card-tag">À domicile</span>
              <h3>Le professeur vient chez vous</h3>
              <p>
                Le cours a lieu au domicile de l&apos;élève, dans les quartiers de Toulouse. Le professeur se déplace
                avec ses supports et s&apos;adapte au cadre de travail de l&apos;élève.
              </p>
            </div>
            <div className="cours-mode-card">
              <span className="cours-card-tag">En visio</span>
              <h3>Un cours en ligne, comme en tête-à-tête</h3>
              <p>
                En visioconférence, le professeur partage son écran, corrige les exercices en direct et garde le même
                rythme qu&apos;un cours à domicile. Il suffit d&apos;une connexion internet, d&apos;un casque et du
                cahier de l&apos;élève.
              </p>
            </div>
          </div>
          <div className="cours-quartiers">
            <h3>Quartiers de Toulouse couverts</h3>
            <ul className="cours-chip-list">
              {QUARTIERS.map((quartier) => (
                <li key={quartier}>
                  <span className="cours-chip">{quartier}</span>
                </li>
              ))}
            </ul>
            <p>Les quartiers réellement couverts dépendent du professeur choisi : ils sont indiqués sur chaque fiche.</p>
          </div>
        </div>
      </section>

      <section className="cours-section is-alt" id="faq">
        <div className="container">
          <div className="cours-section-head">
            <p className="eyebrow">Questions fréquentes</p>
            <h2>
              Cours particuliers à Toulouse : <em>vos questions.</em>
            </h2>
          </div>
          <div className="faq-grid">
            {COURS_HUB_FAQS.map((faq) => (
              <details className="faq-item" key={faq.question}>
                <summary>{faq.question}</summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="final-section">
        <div className="container">
          <div className="final-card">
            <div className="final-copy">
              <p className="eyebrow">Prêt à commencer ?</p>
              <h2>
                Trouvez le professeur qui vous <em>correspond.</em>
              </h2>
              <p>
                Choisissez la matière, consultez les créneaux et réservez un cours d&apos;une heure pour {PRICE_LABEL}.
              </p>
            </div>
            <div className="final-actions">
              <Link href="/clients#professeurs" className="btn btn-primary btn-lg">
                Voir les professeurs
                <ArrowRight size={19} />
              </Link>
              <Link href="/prof" className="btn btn-ghost btn-lg">
                Devenir professeur
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
