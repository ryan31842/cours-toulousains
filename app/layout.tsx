import type { Metadata } from "next";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/manrope";
import "./globals.css";
import "./role.css";
import "./onboarding.css";
import "./prof-space.css";
import "./style.css";
import "./cours.css";
import "./legal.css";
import JsonLd from "@/components/JsonLd";
import NavigationProgress from "@/components/NavigationProgress";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import VisitTracker from "@/components/VisitTracker";
import {
  SITE_DESCRIPTION,
  SITE_KEYWORDS,
  SITE_NAME,
  SITE_TAGLINE,
  getSiteOrigin,
  organizationJsonLd,
  socialMetadata,
} from "@/lib/seo";

const DEFAULT_TITLE = `${SITE_NAME} — ${SITE_TAGLINE}`;

export async function generateMetadata(): Promise<Metadata> {
  const googleVerification = process.env.GOOGLE_SITE_VERIFICATION?.trim();
  return {
    metadataBase: new URL(await getSiteOrigin()),
    title: {
      default: DEFAULT_TITLE,
      template: `%s · ${SITE_NAME}`,
    },
    description: SITE_DESCRIPTION,
    applicationName: SITE_NAME,
    appleWebApp: { capable: true, title: SITE_NAME },
    keywords: SITE_KEYWORDS,
    authors: [{ name: SITE_NAME }],
    creator: SITE_NAME,
    publisher: SITE_NAME,
    category: "education",
    other: {
      "geo.region": "FR-31",
      "geo.placename": "Toulouse",
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    ...(googleVerification ? { verification: { google: googleVerification } } : {}),
    ...socialMetadata({ title: DEFAULT_TITLE, description: SITE_DESCRIPTION, path: "/" }),
  };
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const origin = await getSiteOrigin();
  return (
    <html lang="fr">
      <body>
        <JsonLd data={organizationJsonLd(origin)} />
        <NavigationProgress />
        <VisitTracker />
        <SiteHeader />
        <main>{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
