import { isIP } from "node:net";
import { dbAll, dbRun } from "./db";

export type VisitDay = { day: string; label: string; visitors: number; views: number };

export type VisitSourceKind = "search" | "ia" | "site" | "campaign" | "direct";

export type VisitSource = { label: string; kind: VisitSourceKind };

export type VisitSourceStat = { source: string; kind: string; views: number };

export type VisitLogEntry = {
  id: number;
  createdAt: string;
  path: string;
  source: string;
  sourceKind: string;
  ip: string | null;
  city: string | null;
  country: string | null;
  device: string | null;
  browser: string | null;
  os: string | null;
  model: string | null;
  screen: string | null;
};

export type VisitCountStat = { label: string; views: number };

export type VisitLocationStat = { city: string | null; country: string | null; views: number };

export type VisitDetails = {
  sources: VisitSourceStat[];
  pages: VisitCountStat[];
  locations: VisitLocationStat[];
  devices: VisitCountStat[];
  models: VisitCountStat[];
  browsers: VisitCountStat[];
  screens: VisitCountStat[];
  visits: VisitLogEntry[];
};

export type VisitRecordInput = {
  path: unknown;
  visitorId?: unknown;
  referrer?: unknown;
  utmSource?: unknown;
  siteHost?: unknown;
  ip?: unknown;
  city?: unknown;
  country?: unknown;
  device?: unknown;
  browser?: unknown;
  os?: unknown;
  platform?: unknown;
  platformVersion?: unknown;
  model?: unknown;
  architecture?: unknown;
  screen?: unknown;
};

const PARIS_DAY = new Intl.DateTimeFormat("fr-CA", {
  timeZone: "Europe/Paris",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
const DAY_LABEL = new Intl.DateTimeFormat("fr-FR", {
  day: "2-digit",
  month: "2-digit",
  timeZone: "UTC",
});
const VISITOR_ID = /^[a-zA-Z0-9-]{8,64}$/;
const IGNORED_PATH = /^\/(admin|api|_next|__freebuff)/;
const LOG_RETENTION_DAYS = 365;
const LOG_LIMIT = 200;

const AI_SOURCES: { label: string; matches: RegExp }[] = [
  { label: "ChatGPT", matches: /(^|\.)(chatgpt\.com|chat\.openai\.com)$/ },
  { label: "Perplexity", matches: /(^|\.)perplexity\.ai$/ },
  { label: "Gemini", matches: /(^|\.)gemini\.google\.[a-z]{2,3}(\.[a-z]{2})?$/ },
  { label: "Claude", matches: /(^|\.)claude\.ai$/ },
  { label: "Copilot", matches: /(^|\.)copilot\.microsoft\.com$/ },
  { label: "Mistral", matches: /(^|\.)(chat\.mistral\.ai|lechat\.mistral\.ai)$/ },
  { label: "Grok", matches: /(^|\.)grok\.com$/ },
];

const SEARCH_SOURCES: { label: string; matches: RegExp }[] = [
  { label: "Google", matches: /(^|\.)google\.[a-z]{2,3}(\.[a-z]{2})?$/ },
  { label: "Bing", matches: /(^|\.)bing\.com$/ },
  { label: "Yahoo", matches: /(^|\.)([a-z]{2}\.)?search\.yahoo\.[a-z]{2,3}(\.[a-z]{2})?$/ },
  { label: "DuckDuckGo", matches: /(^|\.)duckduckgo\.com$/ },
  { label: "Ecosia", matches: /(^|\.)ecosia\.org$/ },
  { label: "Qwant", matches: /(^|\.)qwant\.com$/ },
  { label: "Yandex", matches: /(^|\.)(yandex\.[a-z]{2,3}(\.[a-z]{2})?|ya\.ru)$/ },
  { label: "Brave Search", matches: /(^|\.)search\.brave\.com$/ },
  { label: "Startpage", matches: /(^|\.)startpage\.com$/ },
  { label: "Baidu", matches: /(^|\.)baidu\.com$/ },
  { label: "Ask", matches: /(^|\.)ask\.com$/ },
  { label: "Seznam", matches: /(^|\.)seznam\.cz$/ },
  { label: "Naver", matches: /(^|\.)search\.naver\.com$/ },
  { label: "AOL", matches: /(^|\.)search\.aol\.com$/ },
];

const BOT_UA = /bot\b|bot\/|crawler|spider|crawl|slurp|bingpreview|facebookexternalhit|headlesschrome|lighthouse|pagespeed|curl\/|wget\/|python-requests/i;

/** Journée civile à Paris, au format AAAA-MM-JJ. */
function parisDay(date: Date): string {
  return PARIS_DAY.format(date);
}

/** Décale une journée civile de quelques jours sans tenir compte des fuseaux. */
function shiftDay(day: string, delta: number): string {
  const date = new Date(`${day}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + delta);
  return date.toISOString().slice(0, 10);
}

function cleanText(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const clean = value.replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, max);
  return clean || null;
}

function cleanUtm(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const clean = value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, " ")
    .trim()
    .slice(0, 40);
  return clean || null;
}

function normalizeIp(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const candidate = value
    .trim()
    .replace(/^\[|\]$/g, "")
    .replace(/^::ffff:/i, "");
  return candidate && candidate.length <= 45 && isIP(candidate) ? candidate : null;
}

function cleanCountry(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const code = value.trim().toUpperCase();
  return /^[A-Z]{2}$/.test(code) ? code : null;
}

function parseUrl(value: string): URL | null {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:" ? url : null;
  } catch {
    return null;
  }
}

/** Retrouve le moteur de recherche, l'assistant IA ou le site d'où vient le visiteur. */
export function classifyVisitSource(
  referrerRaw: unknown,
  utmSourceRaw: unknown,
  siteHost?: string | null,
): VisitSource {
  const site = (typeof siteHost === "string" ? siteHost : "").toLowerCase().replace(/^www\./, "").split(":")[0];
  const referrer = typeof referrerRaw === "string" ? referrerRaw.trim().slice(0, 1000) : "";
  const refUrl = referrer ? parseUrl(referrer) : null;

  if (refUrl) {
    const host = refUrl.hostname.toLowerCase().replace(/^www\./, "");
    if (host && host !== site) {
      if (host === "mail.google.com") return { label: "Gmail", kind: "site" };
      for (const entry of AI_SOURCES) {
        if (entry.matches.test(host)) return { label: entry.label, kind: "ia" };
      }
      for (const entry of SEARCH_SOURCES) {
        if (entry.matches.test(host)) return { label: entry.label, kind: "search" };
      }
      return { label: host.slice(0, 120), kind: "site" };
    }
  }

  const utm = cleanUtm(utmSourceRaw);
  if (utm) return { label: `Campagne : ${utm}`, kind: "campaign" };
  return { label: "Accès direct", kind: "direct" };
}

/** Système d'exploitation d'après l'en-tête User-Agent (les navigateurs figent parfois la version). */
function parseOsFromUa(ua: string): string | null {
  if (!ua) return null;
  if (/iPhone|iPad|iPod/i.test(ua)) {
    const match = ua.match(/OS (\d+)[_.](\d+)/i);
    return match ? `iOS ${match[1]}.${match[2]}` : "iOS";
  }
  if (/Android/i.test(ua)) {
    const match = ua.match(/Android\s+(\d+(?:\.\d+)?)/i);
    return match ? `Android ${match[1]}` : "Android";
  }
  if (/Windows NT 10\.0/i.test(ua)) return "Windows 10 ou 11";
  if (/Windows NT 6\.3/i.test(ua)) return "Windows 8.1";
  if (/Windows NT 6\.1/i.test(ua)) return "Windows 7";
  if (/Windows/i.test(ua)) return "Windows";
  if (/CrOS/i.test(ua)) return "ChromeOS";
  if (/Macintosh|Mac OS X/i.test(ua)) {
    const match = ua.match(/Mac OS X (\d+)[_.](\d+)/i);
    if (match && !(match[1] === "10" && match[2] === "15")) return `macOS ${match[1]}.${match[2]}`;
    return "macOS";
  }
  if (/Linux/i.test(ua)) return "Linux";
  return null;
}

/** Précise le système avec les informations du navigateur (Chrome, Edge) : version, puce ARM ou Intel. */
function refineOs(
  uaOs: string | null,
  platformRaw: unknown,
  platformVersionRaw: unknown,
  architectureRaw: unknown,
): string | null {
  const platform = (cleanText(platformRaw, 24) ?? "").toLowerCase();
  const version = cleanText(platformVersionRaw, 24) ?? "";
  const parts = version.split(".").filter(Boolean);
  const architecture = (cleanText(architectureRaw, 16) ?? "").toLowerCase();
  const archLabel = architecture === "arm" ? " (ARM)" : architecture === "x86" ? " (Intel)" : "";

  if (platform === "macos") {
    const short = parts.length >= 2 ? `${parts[0]}.${parts[1]}` : parts[0];
    return `${short ? `macOS ${short}` : "macOS"}${archLabel}`;
  }
  if (platform === "windows") {
    const major = Number(parts[0] ?? 0);
    if (major >= 13) return `Windows 11${archLabel}`;
    if (major > 0) return `Windows 10${archLabel}`;
    return uaOs === "Windows 10 ou 11" ? "Windows" : (uaOs ?? "Windows");
  }
  if (platform === "android") {
    if (parts[0]) return `Android ${parts[0]}`;
    return uaOs ?? "Android";
  }
  if (platform === "chrome os" || platform === "chromeos") return "ChromeOS";
  if (platform === "linux") return "Linux";
  return uaOs;
}

/** Taille de l'écran en pixels CSS, au format « 1512x982 ». */
function normalizeScreen(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const match = value.trim().match(/^(\d{2,5})[x×](\d{2,5})$/i);
  if (!match) return null;
  return `${Number(match[1])}x${Number(match[2])}`;
}

/** Type d'appareil, navigateur et système d'après l'en-tête User-Agent, et détection des robots. */
export function parseUserAgent(value: unknown): {
  device: string | null;
  browser: string | null;
  os: string | null;
  bot: boolean;
} {
  const ua = typeof value === "string" ? value.trim().slice(0, 500) : "";
  if (!ua) return { device: null, browser: null, os: null, bot: false };

  const bot = BOT_UA.test(ua);
  const device =
    /ipad|tablet|playbook|silk|kindle/i.test(ua) || (/android/i.test(ua) && !/mobile/i.test(ua))
      ? "Tablette"
      : /mobi|iphone|ipod|windows phone|android|blackberry|opera mini/i.test(ua)
        ? "Mobile"
        : "Ordinateur";

  let browser = "Autre";
  if (/edg(?:e|ios|a)?\//i.test(ua)) browser = "Edge";
  else if (/opr\/|opios|opera/i.test(ua)) browser = "Opera";
  else if (/samsungbrowser/i.test(ua)) browser = "Samsung Internet";
  else if (/firefox\/|fxios\//i.test(ua)) browser = "Firefox";
  else if (/chrome\/|crios\//i.test(ua)) browser = "Chrome";
  else if (/safari\//i.test(ua)) browser = "Safari";

  return { device, browser, os: parseOsFromUa(ua), bot };
}

export type VisitRequestMeta = {
  ip: string | null;
  city: string | null;
  country: string | null;
  device: string | null;
  browser: string | null;
  os: string | null;
  bot: boolean;
};

/** Lit l'adresse IP, la ville et le pays (en-têtes Vercel) et l'appareil depuis la requête. */
export function getVisitRequestMeta(headers: Headers): VisitRequestMeta {
  const forwarded = headers.get("x-forwarded-for") ?? "";
  const rawIp =
    (forwarded.split(",")[0] ?? "").trim() ||
    (headers.get("x-real-ip") ?? "").trim() ||
    (headers.get("x-vercel-forwarded-for") ?? "").trim();

  const cityHeader = headers.get("x-vercel-ip-city");
  let city: string | null = null;
  if (cityHeader) {
    try {
      city = cleanText(decodeURIComponent(cityHeader), 80);
    } catch {
      city = cleanText(cityHeader, 80);
    }
  }

  const ua = parseUserAgent(headers.get("user-agent"));
  return {
    ip: normalizeIp(rawIp),
    city,
    country: cleanCountry(headers.get("x-vercel-ip-country")),
    device: ua.device,
    browser: ua.browser,
    os: ua.os,
    bot: ua.bot,
  };
}

/** Enregistre une page vue (totaux du jour) et son détail : provenance, IP, ville, appareil. */
export async function recordSiteVisit(input: VisitRecordInput): Promise<void> {
  if (typeof input.path !== "string") return;
  const cleanPath = input.path.trim();
  if (!cleanPath.startsWith("/") || cleanPath.startsWith("//") || cleanPath.length > 300) return;
  if (IGNORED_PATH.test(cleanPath)) return;

  const now = new Date();
  const day = parisDay(now);
  const visitorId = typeof input.visitorId === "string" && VISITOR_ID.test(input.visitorId) ? input.visitorId : null;
  const source = classifyVisitSource(
    input.referrer,
    input.utmSource,
    typeof input.siteHost === "string" ? input.siteHost : null,
  );
  const os = refineOs(cleanText(input.os, 40), input.platform, input.platformVersion, input.architecture);
  const model = cleanText(input.model, 48);
  const screen = normalizeScreen(input.screen);

  try {
    await dbRun(
      `INSERT INTO site_visits_daily (day, views, visitors) VALUES (?, 1, 0)
       ON CONFLICT(day) DO UPDATE SET views = views + 1`,
      [day],
    );
    if (visitorId) {
      const inserted = await dbRun(
        "INSERT OR IGNORE INTO site_visits_visitors (day, visitor_id) VALUES (?, ?)",
        [day, visitorId],
      );
      if (inserted.rowsAffected > 0) {
        await dbRun("UPDATE site_visits_daily SET visitors = visitors + 1 WHERE day = ?", [day]);
      }
    }
    await dbRun(
      `INSERT INTO site_visits_log
         (day, created_at, path, visitor_id, source, source_kind, ip, city, country, device, browser, os, model, screen)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        day,
        now.toISOString(),
        cleanPath,
        visitorId,
        source.label,
        source.kind,
        normalizeIp(input.ip),
        cleanText(input.city, 80),
        cleanCountry(input.country),
        cleanText(input.device, 24),
        cleanText(input.browser, 24),
        os,
        model,
        screen,
      ],
    );
    await dbRun("DELETE FROM site_visits_log WHERE day < ?", [shiftDay(day, -LOG_RETENTION_DAYS)]);
  } catch (error) {
    console.error("Enregistrement de la visite impossible :", error);
  }
}

/** Statistiques jour par jour sur les derniers jours demandés (aujourd'hui compris). */
export async function getVisitStats(days: number): Promise<VisitDay[]> {
  const count = Math.min(365, Math.max(1, Math.floor(days)));
  const today = parisDay(new Date());
  const start = shiftDay(today, -(count - 1));
  const rows = await dbAll<{ day: string; views: number; visitors: number }>(
    "SELECT day, views, visitors FROM site_visits_daily WHERE day >= ? AND day <= ? ORDER BY day ASC",
    [start, today],
  );
  const byDay = new Map(rows.map((row) => [row.day, row]));
  const stats: VisitDay[] = [];
  for (let offset = count - 1; offset >= 0; offset--) {
    const day = shiftDay(today, -offset);
    const row = byDay.get(day);
    stats.push({
      day,
      label: DAY_LABEL.format(new Date(`${day}T12:00:00Z`)),
      visitors: Number(row?.visitors ?? 0),
      views: Number(row?.views ?? 0),
    });
  }
  return stats;
}

type RawSourceRow = { source: unknown; kind: unknown; views: unknown };
type RawCountRow = { label: unknown; views: unknown };
type RawLocationRow = { city: unknown; country: unknown; views: unknown };
type RawVisitRow = {
  id: unknown;
  createdAt: unknown;
  path: unknown;
  source: unknown;
  sourceKind: unknown;
  ip: unknown;
  city: unknown;
  country: unknown;
  device: unknown;
  browser: unknown;
  os: unknown;
  model: unknown;
  screen: unknown;
};

function asText(value: unknown, fallback: string): string {
  return value === null || value === undefined ? fallback : String(value);
}

function asOptionalText(value: unknown): string | null {
  return value === null || value === undefined ? null : String(value);
}

/** Provenance des visiteurs et dernières visites détaillées sur la période demandée. */
export async function getVisitDetails(days: number): Promise<VisitDetails> {
  const count = Math.min(365, Math.max(1, Math.floor(days)));
  const today = parisDay(new Date());
  const start = shiftDay(today, -(count - 1));

  const [sourceRows, pageRows, locationRows, deviceRows, modelRows, browserRows, screenRows, visitRows] =
    await Promise.all([
    dbAll<RawSourceRow>(
      `SELECT source, source_kind AS kind, COUNT(*) AS views
         FROM site_visits_log
        WHERE day >= ? AND day <= ?
        GROUP BY source, source_kind
        ORDER BY views DESC, source ASC
        LIMIT 25`,
      [start, today],
    ),
    dbAll<RawCountRow>(
      `SELECT path AS label, COUNT(*) AS views
         FROM site_visits_log
        WHERE day >= ? AND day <= ?
        GROUP BY path
        ORDER BY views DESC, path ASC
        LIMIT 12`,
      [start, today],
    ),
    dbAll<RawLocationRow>(
      `SELECT city, country, COUNT(*) AS views
         FROM site_visits_log
        WHERE day >= ? AND day <= ?
        GROUP BY city, country
        ORDER BY views DESC, city ASC
        LIMIT 12`,
      [start, today],
    ),
    dbAll<RawCountRow>(
      `SELECT COALESCE(device, 'Inconnu')
              || CASE WHEN os IS NOT NULL AND os <> '' THEN ' · ' || os ELSE '' END AS label,
              COUNT(*) AS views
         FROM site_visits_log
        WHERE day >= ? AND day <= ?
        GROUP BY device, os
        ORDER BY views DESC, label ASC
        LIMIT 12`,
      [start, today],
    ),
    dbAll<RawCountRow>(
      `SELECT COALESCE(NULLIF(model, ''), 'Non communiqué') AS label, COUNT(*) AS views
         FROM site_visits_log
        WHERE day >= ? AND day <= ?
        GROUP BY COALESCE(NULLIF(model, ''), 'Non communiqué')
        ORDER BY views DESC, label ASC
        LIMIT 10`,
      [start, today],
    ),
    dbAll<RawCountRow>(
      `SELECT COALESCE(browser, 'Inconnu') AS label, COUNT(*) AS views
         FROM site_visits_log
        WHERE day >= ? AND day <= ?
        GROUP BY COALESCE(browser, 'Inconnu')
        ORDER BY views DESC, label ASC
        LIMIT 10`,
      [start, today],
    ),
    dbAll<RawCountRow>(
      `SELECT COALESCE(screen, 'Inconnu') AS label, COUNT(*) AS views
         FROM site_visits_log
        WHERE day >= ? AND day <= ?
        GROUP BY COALESCE(screen, 'Inconnu')
        ORDER BY views DESC, label ASC
        LIMIT 10`,
      [start, today],
    ),
    dbAll<RawVisitRow>(
      `SELECT id, created_at AS createdAt, path, source, source_kind AS sourceKind,
              ip, city, country, device, browser, os, model, screen
         FROM site_visits_log
        WHERE day >= ? AND day <= ?
        ORDER BY id DESC
        LIMIT ${LOG_LIMIT}`,
      [start, today],
    ),
  ]);

  const countStat = (row: RawCountRow): VisitCountStat => ({
    label: asText(row.label, "Inconnu"),
    views: Number(row.views ?? 0),
  });

  return {
    sources: sourceRows.map((row) => ({
      source: asText(row.source, "Accès direct"),
      kind: asText(row.kind, "direct"),
      views: Number(row.views ?? 0),
    })),
    pages: pageRows.map((row) => countStat({ label: asText(row.label, "/"), views: row.views })),
    locations: locationRows.map((row) => ({
      city: asOptionalText(row.city),
      country: asOptionalText(row.country),
      views: Number(row.views ?? 0),
    })),
    devices: deviceRows.map(countStat),
    models: modelRows.map(countStat),
    browsers: browserRows.map(countStat),
    screens: screenRows.map(countStat),
    visits: visitRows.map((row) => ({
      id: Number(row.id ?? 0),
      createdAt: asText(row.createdAt, ""),
      path: asText(row.path, "/"),
      source: asText(row.source, "Accès direct"),
      sourceKind: asText(row.sourceKind, "direct"),
      ip: asOptionalText(row.ip),
      city: asOptionalText(row.city),
      country: asOptionalText(row.country),
      device: asOptionalText(row.device),
      browser: asOptionalText(row.browser),
      os: asOptionalText(row.os),
      model: asOptionalText(row.model),
      screen: asOptionalText(row.screen),
    })),
  };
}
