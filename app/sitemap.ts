import type { MetadataRoute } from "next";
import { listApprovedTeachers } from "@/lib/enseignants";
import { getSiteOrigin } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = await getSiteOrigin();
  const now = new Date();

  const pages: MetadataRoute.Sitemap = [
    { url: `${origin}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${origin}/clients`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${origin}/prof`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
  ];

  const teachers: MetadataRoute.Sitemap = (await listApprovedTeachers()).map((teacher) => ({
    url: `${origin}/professeurs/${teacher.slug}`,
    lastModified: now,
    changeFrequency: "daily",
    priority: 0.8,
  }));

  return [...pages, ...teachers];
}
