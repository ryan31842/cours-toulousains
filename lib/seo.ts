import { cache } from "react";
import { headers } from "next/headers";
import { CONTACT_EMAIL, PRICE_CENTS, PRICE_LABEL } from "./constants";
import { getRequestOrigin } from "./site";
import { teacherFullName, type Teacher } from "./teachers";

export const SITE_NAME = "Cours Toulousains";
export const SITE_TAGLINE = `Cours particuliers à Toulouse, ${PRICE_LABEL} l'heure`;
export const SEO_TITLE = `Cours particuliers pas cher à Toulouse, ${PRICE_LABEL} l'heure`;
const SEO_PRICE = `${PRICE_LABEL} l'heure tout compris`;
export const SITE_DESCRIPTION = `${SITE_NAME} : des cours particuliers pas cher à Toulouse, ${SEO_PRICE}. Choisissez votre professeur particulier, consultez son emploi du temps et réservez un cours d'une heure, à domicile ou en visio.`;
export const HOME_DESCRIPTION = `Cours particuliers pas cher à Toulouse : ${SEO_PRICE}, à domicile ou en visio. Choisissez votre professeur particulier, consultez ses créneaux et réservez un cours d'une heure, sans abonnement.`;
export const CLIENTS_DESCRIPTION = `Cours particuliers pas cher à Toulouse : ${SEO_PRICE}, sans abonnement. Choisissez votre professeur particulier, consultez son emploi du temps et réservez un cours d'une heure, à domicile ou en visio.`;

const SCHEMA_CONTEXT = "https://schema.org";
const TOULOUSE_ADDRESS = {
  "@type": "PostalAddress",
  addressLocality: "Toulouse",
  postalCode: "31000",
  addressRegion: "Occitanie",
  addressCountry: "FR",
};
const TOULOUSE_AREA = { "@type": "City", name: "Toulouse" };
const OFFER_PRICE = { price: (PRICE_CENTS / 100).toFixed(2), priceCurrency: "EUR" };
const SERVICE_TYPE = "Cours particuliers";
export const SITE_KEYWORDS = [
  "Cours Toulousains",
  "cours particuliers",
  "cours particuliers Toulouse",
  "cours particuliers pas cher",
  "cours particuliers pas cher Toulouse",
  "cours particuliers pas chers",
  "cours particuliers pas chers Toulouse",
  "cours particulier pas cher Toulouse",
  "cours particulier Toulouse 25 euros",
  "professeur particulier Toulouse",
  "professeur particulier pas cher Toulouse",
  "soutien scolaire Toulouse",
  "soutien scolaire pas cher",
  "cours à domicile Toulouse",
  "cours en visio",
  "aide aux devoirs Toulouse",
  "cours de maths Toulouse",
  "cours de physique-chimie Toulouse",
  "cours d'anglais Toulouse",
];

/** Questions fréquentes affichées sur la page clients et reprises dans les données structurées. */
export const SEO_FAQS = [
  {
    question: "Combien coûte un cours particulier à Toulouse ?",
    answer: `Un cours particulier d'une heure avec un professeur de ${SITE_NAME} coûte ${PRICE_LABEL} tout compris, sans abonnement ni frais de dossier.`,
  },
  {
    question: "Qu'est-ce qui est inclus dans un cours particulier pas cher ?",
    answer: `Le prix de ${PRICE_LABEL} comprend un cours d'une heure en tête-à-tête avec un professeur validé par notre équipe, à domicile à Toulouse ou en visio selon le professeur. Vous payez uniquement le cours réservé.`,
  },
  {
    question: "Quelles matières et quels niveaux sont proposés ?",
    answer: `Les professeurs de ${SITE_NAME} accompagnent les élèves du primaire, du collège et du lycée en mathématiques, physique-chimie, français, anglais, SVT, histoire-géographie et aide aux devoirs. La liste des matières disponibles est indiquée sur chaque fiche professeur.`,
  },
  {
    question: "Comment réserver un cours particulier à Toulouse ?",
    answer: `Choisissez un professeur, consultez son emploi du temps sur 14 jours, sélectionnez un créneau libre, créez votre compte parent et payez ${PRICE_LABEL} en ligne. Le cours est confirmé immédiatement.`,
  },
  {
    question: "Faut-il payer un abonnement pour prendre des cours particuliers ?",
    answer: `Non. ${SITE_NAME} fonctionne sans abonnement et sans engagement : chaque cours d'une heure est réservé et payé à l'unité pour ${PRICE_LABEL}.`,
  },
];

/** Origine publique du site : NEXT_PUBLIC_SITE_URL, sinon l'hôte de la requête (une seule lecture par requête). */
export const getSiteOrigin = cache(async (): Promise<string> => {
  if (process.env.NEXT_PUBLIC_SITE_URL?.trim()) return getRequestOrigin(new Headers());
  try {
    return getRequestOrigin(await headers());
  } catch {
    return getRequestOrigin(new Headers());
  }
});

type SocialInput = {
  title: string;
  description: string;
  path: string;
  image?: string;
  type?: "website" | "profile";
};

/** Balises Open Graph et Twitter pour le partage et Google. */
export function socialMetadata({ title, description, path, image, type = "website" }: SocialInput) {
  const defaultImage = {
    url: "/og",
    width: 1200,
    height: 630,
    alt: `${SITE_NAME} — ${SITE_TAGLINE}`,
  };
  return {
    openGraph: {
      type,
      locale: "fr_FR",
      url: path,
      siteName: SITE_NAME,
      title,
      description,
      images: image ? [{ url: image, alt: title }] : [defaultImage],
    },
    twitter: {
      card: "summary_large_image" as const,
      title,
      description,
      images: image ? [image] : ["/og"],
    },
  };
}

/** Données structurées de l'entreprise et du site, pour comprendre la marque « Cours Toulousains ». */
export function organizationJsonLd(origin: string) {
  const orgId = `${origin}/#organisation`;
  const websiteId = `${origin}/#site`;
  return {
    "@context": SCHEMA_CONTEXT,
    "@graph": [
      {
        "@type": ["EducationalOrganization", "LocalBusiness"],
        "@id": orgId,
        name: SITE_NAME,
        alternateName: "Cours Toulousains Toulouse",
        url: `${origin}/`,
        logo: `${origin}/icon.svg`,
        image: `${origin}/og`,
        description: SITE_DESCRIPTION,
        email: CONTACT_EMAIL,
        address: TOULOUSE_ADDRESS,
        areaServed: TOULOUSE_AREA,
        slogan: SEO_TITLE,
        knowsAbout: ["Cours particuliers", "Soutien scolaire", "Aide aux devoirs", "Mathématiques", "Physique-Chimie"],
        priceRange: PRICE_LABEL,
        currenciesAccepted: "EUR",
        makesOffer: {
          "@type": "Offer",
          ...OFFER_PRICE,
          itemOffered: {
            "@type": "Service",
            name: "Cours particulier d'une heure à Toulouse",
            serviceType: SERVICE_TYPE,
            provider: { "@id": orgId },
            areaServed: TOULOUSE_AREA,
          },
        },
      },
      {
        "@type": "WebSite",
        "@id": websiteId,
        url: `${origin}/`,
        name: SITE_NAME,
        inLanguage: "fr-FR",
        description: SITE_DESCRIPTION,
        publisher: { "@id": orgId },
      },
    ],
  };
}

/** Questions fréquentes, pour aider Google à comprendre l'offre et le tarif. */
export function faqJsonLd() {
  return {
    "@context": SCHEMA_CONTEXT,
    "@type": "FAQPage",
    mainEntity: SEO_FAQS.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

/** Liste des professeurs pour la page d'accueil client. */
export function teacherListJsonLd(origin: string, teachers: Teacher[]) {
  return {
    "@context": SCHEMA_CONTEXT,
    "@type": "ItemList",
    name: `Professeurs particuliers à Toulouse — ${SITE_NAME}`,
    numberOfItems: teachers.length,
    itemListElement: teachers.map((teacher, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: `${origin}/professeurs/${teacher.slug}`,
      name: `${teacherFullName(teacher)} — ${teacher.subject} à Toulouse`,
    })),
  };
}

/** Fiche d'un professeur : personne, cours et tarif. */
export function teacherJsonLd(origin: string, teacher: Teacher, path: string) {
  const url = `${origin}${path}`;
  const fullName = teacherFullName(teacher);
  const subjectLower = teacher.subject.toLowerCase();
  const image = teacher.photo ? (teacher.photo.startsWith("/") ? `${origin}${teacher.photo}` : teacher.photo) : undefined;
  return {
    "@context": SCHEMA_CONTEXT,
    "@graph": [
      {
        "@type": "Person",
        "@id": `${url}#professeur`,
        name: fullName,
        jobTitle: `Professeur particulier de ${subjectLower}`,
        description: teacher.bio,
        url,
        ...(image ? { image } : {}),
        worksFor: { "@type": "EducationalOrganization", name: SITE_NAME, url: `${origin}/` },
        address: TOULOUSE_ADDRESS,
        knowsAbout: [teacher.subject, ...teacher.levels],
        knowsLanguage: "fr",
      },
      {
        "@type": "Offer",
        "@id": `${url}#offre`,
        name: `Cours particulier de ${subjectLower} à Toulouse`,
        description: `Cours d'une heure ${teacher.modes.join(" ou ").toLowerCase()} avec ${fullName}.`,
        ...OFFER_PRICE,
        availability: "https://schema.org/InStock",
        url,
        itemOffered: {
          "@type": "Service",
          name: `Cours particulier de ${subjectLower}`,
          serviceType: SERVICE_TYPE,
          provider: { "@id": `${url}#professeur` },
          areaServed: TOULOUSE_AREA,
        },
      },
    ],
  };
}
