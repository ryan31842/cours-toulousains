import type { MetadataRoute } from "next";
import { PRICE_LABEL } from "@/lib/constants";
import { SITE_NAME } from "@/lib/seo";

// Manifeste de l'application : indique aux moteurs et au navigateur le nom « Cours Toulousains ».
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_NAME,
    short_name: SITE_NAME,
    description: `Cours particuliers à Toulouse, ${PRICE_LABEL} l'heure, à domicile ou en visio.`,
    lang: "fr-FR",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#fffdfa",
    theme_color: "#271734",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
  };
}
