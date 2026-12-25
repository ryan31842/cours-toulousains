import type { Metadata } from "next";
import Link from "next/link";
import CustomBlocks from "@/components/CustomBlocks";
import JsonLd from "@/components/JsonLd";
import SubjectTicker from "@/components/SubjectTicker";
import TeacherCard from "@/components/TeacherCard";
import { ArrowRight, CalendarIcon, Check, CreditCard, GraduationCap, Sparkles } from "@/components/Icons";
import { PRICE_LABEL } from "@/lib/constants";
import { COURS_ALL, coursPath } from "@/lib/cours";
import { getSiteContent } from "@/lib/content";
import { listApprovedTeachers } from "@/lib/enseignants";
import {
  CLIENTS_DESCRIPTION,
  SEO_FAQS,
  SEO_TITLE,
  SITE_NAME,
  faqJsonLd,
  getSiteOrigin,
  socialMetadata,
  teacherListJsonLd,
} from "@/lib/seo";

const PAGE_TITLE = `${SEO_TITLE} | ${SITE_NAME}`;

// Page statique, régénérée à chaque validation de professeur (et au plus tard toutes les heures).
export const revalidate = 3600;

export const metadata: Metadata = {
  title: { absolute: PAGE_TITLE },
  description: CLIENTS_DESCRIPTION,
  alternates: { canonical: "/clients" },
  ...socialMetadata({ title: PAGE_TITLE, description: CLIENTS_DESCRIPTION, path: "/clients" }),
};

const STEPS = [
  {
    number: "01",
    title: "Choisissez un profil",
    text: "Parcourez les fiches de nos professeurs toulousains. Leur matière, leurs niveaux et leurs quartiers sont indiqués pour vous aider à choisir.",
    icon: <Sparkles size={22} />,
  },
  {
    number: "02",
    title: "Cliquez sur son profil",
    text: "L'emploi du temps du professeur s'affiche sur les 14 prochains jours. Les créneaux libres sont en violet, ceux déjà pris sont grisés.",
    icon: <CalendarIcon size={22} />,
  },
  {
    number: "03",
    title: `Réservez et payez ${PRICE_LABEL}`,
    text: "Créez votre compte parent, sélectionnez l'heure qui vous convient et réglez en ligne. Votre cours est immédiatement confirmé.",
    icon: <CreditCard size={22} />,
  },
];

export default async function ClientHomePage() {
  const [origin, content, teachers] = await Promise.all([getSiteOrigin(), getSiteContent(), listApprovedTeachers()]);
  const { texts } = content;
  const clientBlocks = content.blocks.filter((block) => block.page === "clients");

  return (
    <div className="home">
      {teachers.length > 0 ? <JsonLd data={teacherListJsonLd(origin, teachers)} /> : null}
      <JsonLd data={faqJsonLd()} />
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">
              <span className="eyebrow-dot" />
              Cours Toulousains · Cours particuliers à Toulouse
            </p>
            <h1>
              {texts.clientsTitleLead} <em>{texts.clientsTitleEm}</em> {texts.clientsTitleTail}
            </h1>
            <p className="hero-lead">{texts.clientsLead}</p>
            <div className="hero-actions">
              <Link href="#professeurs" className="btn btn-primary btn-lg">
                Trouver mon prof
                <ArrowRight size={19} />
              </Link>
              <Link href="#fonctionnement" className="btn btn-ghost btn-lg">
                Comment ça marche
              </Link>
            </div>
            <ul className="hero-points">
              <li>
                <Check size={16} /> Profils vérifiés avant publication
              </li>
              <li>
                <Check size={16} /> À domicile ou en visio
              </li>
              <li>
                <Check size={16} /> {PRICE_LABEL} l&apos;heure, sans frais cachés
              </li>
            </ul>
          </div>

          <div className="hero-visual" aria-hidden="true">
            <div className="hero-blob" />
            <div className="hero-coming-card">
              <span className="hero-coming-icon">
                <GraduationCap size={30} />
              </span>
              <strong>{teachers.length > 0 ? "Des profs vérifiés" : "Les premiers profs arrivent"}</strong>
              <p>Chaque fiche est contrôlée par notre équipe avant d&apos;être proposée aux parents.</p>
              <span className="hero-coming-pill">
                <Check size={15} /> Validation avant publication
              </span>
            </div>
            <div className="hero-sticker">
              <Sparkles size={16} />
              <strong>{PRICE_LABEL}</strong>
              <span>l&apos;heure</span>
            </div>
            <div className="hero-badge">
              <span className="hero-badge-icon">
                <CalendarIcon size={20} />
              </span>
              <span>
                <strong>Réservation simple</strong>
                <small>Un créneau, un prof, 1 h</small>
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="hero-ticker">
        <SubjectTicker />
      </div>

      <section className="section teachers-section" id="professeurs">
        <div className="container">
          <div className="section-head">
            <div>
              <p className="eyebrow">Nos professeurs</p>
              <h2>
                {texts.teachersTitleLead} <em>{texts.teachersTitleEm}</em>
              </h2>
            </div>
            <p className="section-lead">
              {teachers.length > 0
                ? "Cliquez sur un profil pour découvrir l'emploi du temps du professeur et réserver le créneau qui vous arrange."
                : "Les professeurs validés par notre équipe apparaîtront ici. Vous enseignez ? Créez votre fiche pour être le premier."}
            </p>
          </div>

          {teachers.length > 0 ? (
            <div className="teacher-grid">
              {teachers.map((teacher) => (
                <TeacherCard key={teacher.id} teacher={teacher} />
              ))}
            </div>
          ) : (
            <div className="teachers-empty">
              <span className="teachers-empty-icon">
                <GraduationCap size={30} />
              </span>
              <h3>Pas encore de professeur disponible.</h3>
              <p>
                Les fiches professeurs sont vérifiées par notre équipe avant d&apos;être publiées. Revenez bientôt pour
                choisir votre professeur, ou inscrivez-vous dès maintenant.
              </p>
              <Link href="/prof" className="btn btn-primary">
                Devenir professeur
                <ArrowRight size={17} />
              </Link>
            </div>
          )}
        </div>
      </section>

      <section className="section how-section" id="fonctionnement">
        <div className="container">
          <div className="how-head">
            <div>
              <p className="eyebrow eyebrow-light">Comment ça marche</p>
              <h2>
                {texts.howTitleLead} <em>{texts.howTitleEm}</em>
              </h2>
            </div>
            <p className="how-lead">{texts.howLead}</p>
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
            <Link href="#professeurs" className="btn btn-light btn-lg">
              Choisir mon professeur
              <ArrowRight size={19} />
            </Link>
            <span>Compte parent gratuit · Paiement unique de {PRICE_LABEL}</span>
          </div>
        </div>
      </section>

      <section className="section price-section" id="tarif">
        <div className="container">
          <div className="price-band">
            <div className="price-figure">
              <div className="price-amount">{PRICE_LABEL}</div>
              <div className="price-unit">l&apos;heure, tout compris</div>
              <span className="price-spark" aria-hidden="true">
                <Sparkles size={26} />
              </span>
            </div>
            <div className="price-copy">
              <p className="eyebrow">Un tarif clair</p>
              <h2>
                {texts.priceTitleLead} <em>{texts.priceTitleEm}</em>
              </h2>
              <p className="price-text">{texts.priceText}</p>
              <ul className="price-list">
                <li>
                  <Check size={17} /> Cours d&apos;une heure, en tête-à-tête
                </li>
                <li>
                  <Check size={17} /> À domicile ou en visio selon le prof
                </li>
                <li>
                  <Check size={17} /> Aucun abonnement, aucun frais de dossier
                </li>
                <li>
                  <Check size={17} /> Paiement en ligne unique et sécurisé
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="section faq-section" id="faq">
        <div className="container">
          <div className="section-head">
            <div>
              <p className="eyebrow">Questions fréquentes</p>
              <h2>
                Cours particuliers pas cher : <em>vos questions.</em>
              </h2>
            </div>
            <p className="section-lead">
              Le tarif, les matières, les niveaux et la réservation : tout ce qu&apos;il faut savoir avant de réserver
              un cours particulier à Toulouse.
            </p>
          </div>
          <div className="faq-grid">
            {SEO_FAQS.map((faq) => (
              <details className="faq-item" key={faq.question}>
                <summary>{faq.question}</summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </div>
          <div className="cours-inline-links">
            <h3>Cours particuliers par matière et par niveau</h3>
            <ul className="cours-chip-list">
              <li>
                <Link href="/cours-particuliers" className="cours-chip is-strong">
                  Tous les cours particuliers à Toulouse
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
        </div>
      </section>

      {clientBlocks.length > 0 ? (
        <section className="section site-blocks-section">
          <div className="container">
            <CustomBlocks blocks={clientBlocks} />
          </div>
        </section>
      ) : null}

      <section className="final-section">
        <div className="container">
          <div className="final-card">
            <div className="final-copy">
              <p className="eyebrow">{teachers.length > 0 ? "Prêt à commencer ?" : "Vous êtes professeur ?"}</p>
              <h2>
                {teachers.length > 0 ? (
                  <>
                    Le prochain bon prof est peut-être <em>à trois rues.</em>
                  </>
                ) : (
                  <>
                    Votre fiche peut être <em>la première.</em>
                  </>
                )}
              </h2>
              <p>
                {teachers.length > 0
                  ? "Choisissez le profil qui vous inspire et réservez son prochain créneau libre."
                  : "Créez votre fiche professeur : elle sera vérifiée par notre équipe avant d'être proposée aux parents."}
              </p>
            </div>
            <div className="final-actions">
              {teachers.length > 0 ? (
                <Link href="#professeurs" className="btn btn-primary btn-lg">
                  Voir les professeurs
                  <ArrowRight size={19} />
                </Link>
              ) : (
                <Link href="/prof" className="btn btn-primary btn-lg">
                  Créer ma fiche prof
                  <ArrowRight size={19} />
                </Link>
              )}
              <Link href="/inscription" className="btn btn-ghost btn-lg">
                Créer mon compte
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
