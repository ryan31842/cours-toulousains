export const PARIS_TZ = "Europe/Paris";

const pad = (value: number) => String(value).padStart(2, "0");

function parisParts(date: Date) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: PARIS_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (type: string) => Number(parts.find((part) => part.type === type)?.value ?? "0");
  return {
    year: get("year"),
    month: get("month"),
    day: get("day"),
    hour: get("hour"),
    minute: get("minute"),
    second: get("second"),
  };
}

/** Décalage entre l'heure de Paris et UTC, en millisecondes, à cet instant. */
export function getParisOffsetMs(date: Date): number {
  const parts = parisParts(date);
  const asUTC = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
  return asUTC - Math.floor(date.getTime() / 1000) * 1000;
}

/** Convertit une date et une heure de Paris (fuseau Europe/Paris) en Date UTC. */
export function parisLocalToUtc(dateKey: string, time: string): Date {
  const [year, month, day] = dateKey.split("-").map(Number);
  const [hour, minute] = time.split(":").map(Number);
  const guess = Date.UTC(year, month - 1, day, hour, minute, 0);
  const firstOffset = getParisOffsetMs(new Date(guess));
  const secondOffset = getParisOffsetMs(new Date(guess - firstOffset));
  return new Date(guess - secondOffset);
}

export function getParisDateKey(date: Date): string {
  const parts = parisParts(date);
  return `${parts.year}-${pad(parts.month)}-${pad(parts.day)}`;
}

export function addDaysToDateKey(dateKey: string, days: number): string {
  const [year, month, day] = dateKey.split("-").map(Number);
  const next = new Date(Date.UTC(year, month - 1, day + days));
  return `${next.getUTCFullYear()}-${pad(next.getUTCMonth() + 1)}-${pad(next.getUTCDate())}`;
}

export function weekdayOfDateKey(dateKey: string): number {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
}

export function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

/** Exemple : « Lundi 5 janvier ». */
export function formatDayLabelParis(iso: string): string {
  const label = new Intl.DateTimeFormat("fr-FR", {
    timeZone: PARIS_TZ,
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date(iso));
  return capitalize(label);
}

/** Exemple : « 17h00 ». */
export function formatTimeParis(iso: string): string {
  const parts = new Intl.DateTimeFormat("fr-FR", {
    timeZone: PARIS_TZ,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(iso));
  const hour = parts.find((part) => part.type === "hour")?.value ?? "00";
  const minute = parts.find((part) => part.type === "minute")?.value ?? "00";
  return `${hour}h${minute}`;
}

export function formatLongSlot(iso: string): string {
  return `${formatDayLabelParis(iso)} à ${formatTimeParis(iso)}`;
}

export type DateBlock = {
  dayNumber: string;
  monthShort: string;
  weekdayShort: string;
};

/** Bloc date pour les cartes « Mes cours ». */
export function getDateBlock(iso: string): DateBlock {
  const date = new Date(iso);
  const parts = new Intl.DateTimeFormat("fr-FR", {
    timeZone: PARIS_TZ,
    day: "numeric",
    month: "short",
    weekday: "short",
  }).formatToParts(date);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return {
    dayNumber: get("day"),
    monthShort: get("month").replace(".", ""),
    weekdayShort: get("weekday").replace(".", ""),
  };
}
