import { headers } from "next/headers";
import { CONTACT_EMAIL, PRICE_LABEL } from "./constants";
import { getRequestOrigin } from "./site";
import type { Teacher } from "./teachers";

export const SITE_NAME = "Cours Toulousains";
export const SITE_TAGLINE = `Cours particuliers à Toulouse, ${PRICE_LABEL} l'heure`;
export const SITE_DESCRIPTION =
  "Cours Toulousains : choisissez votre professeur particulier à Toulouse, consultez son emploi du temps et réservez un cours d'une heure pour 25 €. À domicile ou en visio.";
export const SITE_KEYWORDS = [
  "Cours Toulousains",
  "cours particuliers Toulouse",
  "soutien scolaire Toulouse",
  "professeur particulier Toulouse",
  "cours à domicile Toulouse",
  "cours en visio",
  "aide aux devoirs Toulouse",
];

/** Origine publique du site : NEXT_PUBLIC_SITE_URL, sinon l'hôte de la requête. */
export async function getSiteOrigin(): Promise<string> {
  try {
    return getRequestOrigin(await headers());
  } catch {
    return process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "") || "http://localhost:3000";
  }
}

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
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["EducationalOrganization", "LocalBusiness"],
        "@id": orgId,
        name: SITE_NAME,
        alternateName: "Cours Toulousains Toulouse",
        url: `${origin}/`,
        logo: `${origin}/icon.svg`,
        image: `${origin}/profs/camille.jpg`,
        description: SITE_DESCRIPTION,
        email: CONTACT_EMAIL,
        address: {
          "@type": "PostalAddress",
          addressLocality: "Toulouse",
          postalCode: "31000",
          addressRegion: "Occitanie",
          addressCountry: "FR",
        },
        areaServed: { "@type": "City", name: "Toulouse" },
        priceRange: PRICE_LABEL,
        currenciesAccepted: "EUR",
        makesOffer: {
          "@type": "Offer",
          price: "25.00",
          priceCurrency: "EUR",
          itemOffered: {
            "@type": "Service",
            name: "Cours particulier d'une heure à Toulouse",
            serviceType: "Cours particuliers",
            provider: { "@id": orgId },
            areaServed: { "@type": "City", name: "Toulouse" },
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

/** Liste des professeurs pour la page d'accueil client. */
export function teacherListJsonLd(origin: string, teachers: Teacher[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Professeurs particuliers à Toulouse — Cours Toulousains",
    numberOfItems: teachers.length,
    itemListElement: teachers.map((teacher, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: `${origin}/professeurs/${teacher.slug}`,
      name: `${teacher.firstName} ${teacher.lastName} — ${teacher.subject} à Toulouse`,
    })),
  };
}

/** Fiche d'un professeur : personne, cours et tarif. */
export function teacherJsonLd(origin: string, teacher: Teacher, path: string) {
  const url = `${origin}${path}`;
  const fullName = `${teacher.firstName} ${teacher.lastName}`;
  const image = teacher.photo ? (teacher.photo.startsWith("/") ? `${origin}${teacher.photo}` : teacher.photo) : undefined;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${url}#professeur`,
        name: fullName,
        jobTitle: `Professeur particulier de ${teacher.subject.toLowerCase()}`,
        description: teacher.bio,
        url,
        ...(image ? { image } : {}),
        worksFor: { "@type": "EducationalOrganization", name: SITE_NAME, url: `${origin}/` },
        address: {
          "@type": "PostalAddress",
          addressLocality: "Toulouse",
          addressRegion: "Occitanie",
          addressCountry: "FR",
        },
        knowsAbout: [teacher.subject, ...teacher.levels],
        knowsLanguage: "fr",
      },
      {
        "@type": "Offer",
        "@id": `${url}#offre`,
        name: `Cours particulier de ${teacher.subject.toLowerCase()} à Toulouse`,
        description: `Cours d'une heure ${teacher.modes.join(" ou ").toLowerCase()} avec ${fullName}.`,
        price: "25.00",
        priceCurrency: "EUR",
        availability: "https://schema.org/InStock",
        url,
        itemOffered: {
          "@type": "Service",
          name: `Cours particulier de ${teacher.subject.toLowerCase()}`,
          serviceType: "Cours particuliers",
          provider: { "@id": `${url}#professeur` },
          areaServed: { "@type": "City", name: "Toulouse" },
        },
      },
    ],
  };
}
