import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import { ArrowRight, Check, ChevronRight, Sparkles } from "@/components/Icons";
import { PRICE_LABEL } from "@/lib/constants";
import { COURS_ALL, coursPath, findCoursLanding } from "@/lib/cours";
import { breadcrumbJsonLd, courseJsonLd, faqJsonLd, getSiteOrigin, socialMetadata } from "@/lib/seo";

type PageProps = { params: Promise<{ sujet: string }> };

export const dynamicParams = false;
export const revalidate = 3600;

export function generateStaticParams() {
  return COURS_ALL.map((landing) => ({ sujet: landing.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { sujet } = await params;
  const landing = findCoursLanding(sujet);
  if (!landing) return { title: "Cours introuvable", robots: { index: false, follow: true } };
  const path = coursPath(landing);
  return {
    title: { absolute: landing.title },
    description: landing.description,
    keywords: landing.keywords,
    alternates: { canonical: path },
    ...socialMetadata({ title: landing.title, description: landing.description, path }),
  };
}

export default async function CoursLandingPage({ params }: PageProps) {
  const { sujet } = await params;
  const landing = findCoursLanding(sujet);
  if (!landing) notFound();

  const path = coursPath(landing);
  const origin = await getSiteOrigin();

  return (
    <div className="cours-page">
      <JsonLd data={faqJsonLd(landing.faqs)} />
      <JsonLd
        data={breadcrumbJsonLd(origin, [
          { name: "Accueil", path: "/" },
          { name: "Cours particuliers", path: "/cours-particuliers" },
          { name: landing.name, path },
        ])}
      />
      <JsonLd
        data={courseJsonLd(origin, {
          name: landing.courseName,
          description: landing.description,
          path,
          educationalLevel: landing.kind === "niveau" ? landing.name : undefined,
        })}
      />

      <section className="cours-hero">
        <div className="container">
          <nav className="breadcrumb" aria-label="Fil d'Ariane">
            <Link href="/">Accueil</Link>
            <ChevronRight size={14} />
            <Link href="/cours-particuliers">Cours particuliers</Link>
            <ChevronRight size={14} />
            <span>{landing.name}</span>
          </nav>
          <div className="cours-hero-grid">
            <div className="cours-hero-copy">
              <p className="eyebrow">
                <span className="eyebrow-dot" />
                {landing.eyebrow}
              </p>
              <h1>
                {landing.h1Lead} <em>{landing.h1Em}</em>
              </h1>
              <p className="cours-lead">{landing.lead}</p>
              <div className="cours-actions">
                <Link href="/clients#professeurs" className="btn btn-primary btn-lg">
                  Voir les professeurs
                  <ArrowRight size={19} />
                </Link>
                <Link href="/cours-particuliers#tarif" className="btn btn-ghost btn-lg">
                  Le tarif de {PRICE_LABEL}
                </Link>
              </div>
              <ul className="cours-points">
                {landing.points.map((point) => (
                  <li key={point}>
                    <Check size={16} /> {point}
                  </li>
                ))}
              </ul>
            </div>

            <aside className="cours-price-card" aria-label={`Tarif d'un cours particulier : ${PRICE_LABEL} l'heure`}>
              <span className="cours-price-badge">
                <Sparkles size={16} /> Tarif unique
              </span>
              <strong>{PRICE_LABEL}</strong>
              <span>l&apos;heure, tout compris</span>
              <p>
                {landing.courseName} : un cours particulier d&apos;une heure, à domicile à Toulouse ou en visio, sans
                abonnement.
              </p>
              <Link href="/clients#tarif" className="cours-price-link">
                Voir ce qui est inclus <ArrowRight size={15} />
              </Link>
            </aside>
          </div>
        </div>
      </section>

      <section className="cours-section">
        <div className="container">
          <div className="cours-prose">
            <h2>{landing.guideTitle}</h2>
            {landing.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            {landing.sections.map((section) => (
              <div className="cours-block" key={section.title}>
                <h2>{section.title}</h2>
                <p>{section.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="cours-section is-alt">
        <div className="container">
          <div className="cours-section-head">
            <p className="eyebrow">Questions fréquentes</p>
            <h2>
              {landing.name} : <em>vos questions.</em>
            </h2>
          </div>
          <div className="faq-grid">
            {landing.faqs.map((faq) => (
              <details className="faq-item" key={faq.question}>
                <summary>{faq.question}</summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </div>
          <div className="cours-related">
            <h3>Autres cours particuliers à Toulouse</h3>
            <ul className="cours-chip-list">
              <li>
                <Link href="/cours-particuliers" className="cours-chip is-strong">
                  Tous les cours particuliers
                </Link>
              </li>
              {COURS_ALL.filter((item) => item.slug !== landing.slug).map((item) => (
                <li key={item.slug}>
                  <Link href={coursPath(item)} className="cours-chip">
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="final-section">
        <div className="container">
          <div className="final-card">
            <div className="final-copy">
              <p className="eyebrow">Prêt à commencer ?</p>
              <h2>
                Réservez votre <em>cours particulier</em> à Toulouse.
              </h2>
              <p>
                Choisissez un professeur vérifié, consultez ses créneaux et réservez un cours d&apos;une heure pour{" "}
                {PRICE_LABEL}.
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
