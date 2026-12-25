import { PRICE_LABEL } from "./constants";

/** Textes du site modifiables depuis l'administration. */
export const DEFAULT_SITE_TEXTS = {
  homeEyebrow: "Cours Toulousains · Toulouse",
  homeTitleLead: "Cours particuliers à Toulouse,",
  homeTitleEm: "pas chers.",
  homeLead: `Vous êtes client ou prof ? Côté client, trouvez le bon professeur particulier à Toulouse et réservez un cours d'une heure pour ${PRICE_LABEL}, à domicile ou en visio. Côté prof, créez votre fiche et recevez vos premiers élèves.`,
  homeSeoTitleLead: "Cours particuliers pas cher à Toulouse :",
  homeSeoTitleEm: `${PRICE_LABEL} l'heure`,
  homeSeoText: `Cours Toulousains propose des cours particuliers pas chers aux familles toulousaines : un cours d'une heure en tête-à-tête coûte ${PRICE_LABEL} tout compris, sans abonnement ni frais de dossier. Chaque professeur est vérifié par notre équipe avant d'être proposé aux parents.`,
  clientsTitleLead: "Cours particuliers à Toulouse,",
  clientsTitleEm: "pas chers",
  clientsTitleTail: "et tout près de chez vous.",
  clientsLead: `Cours particuliers pas cher à Toulouse : choisissez votre professeur, découvrez ses créneaux et réservez un cours d'une heure. Simple, local, ${PRICE_LABEL} tout compris, sans abonnement.`,
  teachersTitleLead: "Choisissez votre",
  teachersTitleEm: "prof.",
  howTitleLead: "Un cours réservé en",
  howTitleEm: "trois clics.",
  howLead:
    "Pas de devis, pas d'appel à passer, pas d'abonnement. Vous voyez les profils, les créneaux et le prix. Vous choisissez.",
  priceTitleLead: "Un prix simple,",
  priceTitleEm: "pas de surprise.",
  priceText: `Un cours particulier d'une heure avec un professeur sélectionné, c'est ${PRICE_LABEL}. Ni plus, ni moins. Vous payez uniquement le cours réservé.`,
  footerDescription:
    "Cours Toulousains : des cours particuliers simples et abordables à Toulouse. Choisissez votre professeur, réservez son créneau, c'est parti.",
  footerTagline: "Fait avec soin pour les familles toulousaines.",
};

export type SiteTexts = Record<keyof typeof DEFAULT_SITE_TEXTS, string>;
export type SiteTextKey = keyof SiteTexts;

export type SiteBlockPage = "home" | "clients";

export type SiteBlock = {
  page: SiteBlockPage;
  title: string;
  body: string;
  ctaLabel: string;
  ctaHref: string;
  visible: boolean;
};

export type SiteContent = { texts: SiteTexts; blocks: SiteBlock[] };

export const SITE_PAGES: { value: SiteBlockPage; label: string }[] = [
  { value: "home", label: "Accueil (/)" },
  { value: "clients", label: "Page clients (/clients)" },
];

export type SiteTextField = { key: SiteTextKey; label: string; hint?: string; multiline?: boolean };
export type SiteTextGroup = { title: string; page: string; fields: SiteTextField[] };

/** Regroupement des champs texte affichés dans le formulaire d'administration. */
export const SITE_TEXT_GROUPS: SiteTextGroup[] = [
  {
    title: "Page d'accueil",
    page: "Visible sur /",
    fields: [
      { key: "homeEyebrow", label: "Petite phrase au-dessus du titre" },
      { key: "homeTitleLead", label: "Titre principal — début" },
      { key: "homeTitleEm", label: "Titre principal — partie colorée", hint: "Affichée en italique coloré." },
      { key: "homeLead", label: "Texte d'introduction", multiline: true },
      { key: "homeSeoTitleLead", label: "Titre de la carte « Cours particuliers à Toulouse » — début" },
      {
        key: "homeSeoTitleEm",
        label: "Titre de la carte — partie colorée",
        hint: "Affichée en italique coloré.",
      },
      { key: "homeSeoText", label: "Premier paragraphe de la carte", multiline: true },
    ],
  },
  {
    title: "Page clients",
    page: "Visible sur /clients",
    fields: [
      { key: "clientsTitleLead", label: "Titre principal — début" },
      { key: "clientsTitleEm", label: "Titre principal — partie colorée", hint: "Affichée en italique coloré." },
      { key: "clientsTitleTail", label: "Titre principal — fin" },
      { key: "clientsLead", label: "Texte d'introduction", multiline: true },
      { key: "teachersTitleLead", label: "Titre de la section professeurs — début" },
      { key: "teachersTitleEm", label: "Titre de la section professeurs — partie colorée" },
      { key: "howTitleLead", label: "Titre « Comment ça marche » — début" },
      { key: "howTitleEm", label: "Titre « Comment ça marche » — partie colorée" },
      { key: "howLead", label: "Texte « Comment ça marche »", multiline: true },
      { key: "priceTitleLead", label: "Titre de la section tarif — début" },
      { key: "priceTitleEm", label: "Titre de la section tarif — partie colorée" },
      { key: "priceText", label: "Texte de la section tarif", multiline: true },
    ],
  },
  {
    title: "Pied de page",
    page: "Visible sur toutes les pages",
    fields: [
      { key: "footerDescription", label: "Description sous le logo", multiline: true },
      { key: "footerTagline", label: "Phrase tout en bas du pied de page" },
    ],
  },
];

const TEXT_MAX = 1200;
const BLOCK_TITLE_MAX = 120;
const BLOCK_BODY_MAX = 1600;
const BLOCK_CTA_LABEL_MAX = 60;
const BLOCK_CTA_HREF_MAX = 300;
const MAX_BLOCKS = 20;
const SAFE_HREF = /^(\/(?!\/)|https?:\/\/|mailto:|tel:)/i;

export function defaultSiteContent(): SiteContent {
  return { texts: { ...DEFAULT_SITE_TEXTS }, blocks: [] };
}

function normalizeTexts(raw: unknown): SiteTexts {
  const source = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const texts = { ...DEFAULT_SITE_TEXTS };
  for (const key of Object.keys(DEFAULT_SITE_TEXTS) as SiteTextKey[]) {
    const value = source[key];
    if (typeof value !== "string") continue;
    const trimmed = value.trim();
    if (!trimmed) continue;
    if (trimmed.length > TEXT_MAX) {
      throw new Error(`Un texte dépasse ${TEXT_MAX} caractères. Raccourcissez-le puis réessayez.`);
    }
    texts[key] = trimmed;
  }
  return texts;
}

function normalizeBlocks(raw: unknown): SiteBlock[] {
  if (raw === undefined || raw === null) return [];
  if (!Array.isArray(raw)) throw new Error("La liste des éléments ajoutés est invalide.");
  if (raw.length > MAX_BLOCKS) throw new Error(`${MAX_BLOCKS} éléments ajoutés au maximum.`);

  return raw.map((item) => {
    if (!item || typeof item !== "object") throw new Error("Un élément ajouté est invalide.");
    const block = item as Record<string, unknown>;
    const page: SiteBlockPage = block.page === "clients" ? "clients" : "home";
    if (block.page !== "home" && block.page !== "clients") {
      throw new Error("Choisissez la page d'affichage de chaque élément ajouté.");
    }
    const title = typeof block.title === "string" ? block.title.trim() : "";
    const body = typeof block.body === "string" ? block.body.trim() : "";
    const ctaLabel = typeof block.ctaLabel === "string" ? block.ctaLabel.trim() : "";
    const ctaHref = typeof block.ctaHref === "string" ? block.ctaHref.trim() : "";

    if (!title) throw new Error("Chaque élément ajouté doit avoir un titre.");
    if (title.length > BLOCK_TITLE_MAX) {
      throw new Error(`Le titre d'un élément ajouté dépasse ${BLOCK_TITLE_MAX} caractères.`);
    }
    if (!body) throw new Error(`L'élément « ${title} » doit avoir un texte.`);
    if (body.length > BLOCK_BODY_MAX) {
      throw new Error(`Le texte de l'élément « ${title} » dépasse ${BLOCK_BODY_MAX} caractères.`);
    }
    if (Boolean(ctaLabel) !== Boolean(ctaHref)) {
      throw new Error(`Pour l'élément « ${title} », remplissez le libellé et le lien du bouton, ou laissez les deux vides.`);
    }
    if (ctaLabel.length > BLOCK_CTA_LABEL_MAX) {
      throw new Error(`Le libellé du bouton de l'élément « ${title} » dépasse ${BLOCK_CTA_LABEL_MAX} caractères.`);
    }
    if (ctaHref) {
      if (ctaHref.length > BLOCK_CTA_HREF_MAX) {
        throw new Error(`Le lien du bouton de l'élément « ${title} » est trop long.`);
      }
      if (!SAFE_HREF.test(ctaHref)) {
        throw new Error(`Le lien du bouton de l'élément « ${title} » doit commencer par / ou https://.`);
      }
    }

    return { page, title, body, ctaLabel, ctaHref, visible: block.visible !== false };
  });
}

/** Fusionne les valeurs reçues avec les valeurs par défaut. Lève une erreur si un champ est invalide. */
export function normalizeSiteContent(raw: unknown): SiteContent {
  const input = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  return { texts: normalizeTexts(input.texts), blocks: normalizeBlocks(input.blocks) };
}
