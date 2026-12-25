import type { MetadataRoute } from "next";
import { getSiteOrigin } from "@/lib/seo";

// robots.txt construit avec l'adresse publique du site (NEXT_PUBLIC_SITE_URL).
export const revalidate = 3600;

export default async function robots(): Promise<MetadataRoute.Robots> {
  const origin = await getSiteOrigin();
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/mes-cours", "/paiement/", "/reservation/", "/prof/espace", "/admin"],
      },
    ],
    sitemap: `${origin}/sitemap.xml`,
  };
}
