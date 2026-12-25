import { dbAll, dbRun } from "./db";

export type VisitDay = { day: string; label: string; visitors: number; views: number };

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

/** Enregistre une page vue et, une seule fois par jour, un visiteur anonyme. */
export async function recordSiteVisit(path: unknown, visitorId: unknown): Promise<void> {
  if (typeof path !== "string") return;
  const cleanPath = path.trim();
  if (!cleanPath.startsWith("/") || cleanPath.startsWith("//") || cleanPath.length > 300) return;
  if (IGNORED_PATH.test(cleanPath)) return;

  const day = parisDay(new Date());
  try {
    await dbRun(
      `INSERT INTO site_visits_daily (day, views, visitors) VALUES (?, 1, 0)
       ON CONFLICT(day) DO UPDATE SET views = views + 1`,
      [day],
    );
    if (typeof visitorId === "string" && VISITOR_ID.test(visitorId)) {
      const inserted = await dbRun(
        "INSERT OR IGNORE INTO site_visits_visitors (day, visitor_id) VALUES (?, ?)",
        [day, visitorId],
      );
      if (inserted.rowsAffected > 0) {
        await dbRun("UPDATE site_visits_daily SET visitors = visitors + 1 WHERE day = ?", [day]);
      }
    }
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
