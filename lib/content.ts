import { cachedRead, invalidateCache } from "./cache";
import { defaultSiteContent, normalizeSiteContent, type SiteContent } from "./contentSchema";
import { dbGet, dbRun } from "./db";

const SITE_CACHE_PREFIX = "site:";
// Les pages publiques sont statiques : le contenu est relu en base à chaque rendu
// (build ou régénération après enregistrement). Les lectures simultanées sont mutualisées.
const SITE_CACHE = { freshSeconds: 0, staleSeconds: 0 };
const SITE_KEY = "site";

/** Textes et éléments ajoutés du site (valeurs par défaut si rien n'est enregistré). */
export async function getSiteContent(): Promise<SiteContent> {
  return cachedRead(`${SITE_CACHE_PREFIX}content`, SITE_CACHE, async () => {
    const row = await dbGet<{ value: string }>("SELECT value FROM site_content WHERE key = ?", [SITE_KEY]);
    if (!row) return defaultSiteContent();
    try {
      return normalizeSiteContent(JSON.parse(row.value));
    } catch {
      return defaultSiteContent();
    }
  });
}

/** Enregistre les textes et éléments ajoutés. Lève une erreur de validation si besoin. */
export async function saveSiteContent(raw: unknown): Promise<SiteContent> {
  const content = normalizeSiteContent(raw);
  await dbRun(
    `INSERT INTO site_content (key, value, updated_at) VALUES (?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
    [SITE_KEY, JSON.stringify(content), new Date().toISOString()],
  );
  invalidateCache(SITE_CACHE_PREFIX);
  return content;
}
