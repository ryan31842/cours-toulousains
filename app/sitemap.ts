import type { MetadataRoute } from "next";
import { COURS_ALL, COURS_HUB_PATH, coursPath } from "@/lib/cours";
import { listApprovedTeachers } from "@/lib/enseignants";
import { getSiteOrigin } from "@/lib/seo";

// Plan du site statique, régénéré après validation d'un professeur (et toutes les heures).
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = await getSiteOrigin();
  const now = new Date();

  const pages: MetadataRoute.Sitemap = [
    { url: `${origin}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${origin}${COURS_HUB_PATH}`, lastModified: now, changeFrequency: "weekly", priority: 0.95 },
    { url: `${origin}/clients`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    ...COURS_ALL.map((landing) => ({
      url: `${origin}${coursPath(landing)}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: landing.kind === "matiere" ? 0.8 : 0.75,
    })),
    { url: `${origin}/prof`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${origin}/conditions-generales`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${origin}/politique-de-confidentialite`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];

  const teachers: MetadataRoute.Sitemap = (await listApprovedTeachers()).map((teacher) => ({
    url: `${origin}/professeurs/${teacher.slug}`,
    lastModified: now,
    changeFrequency: "daily",
    priority: 0.8,
  }));

  return [...pages, ...teachers];
}
