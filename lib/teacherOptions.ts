export const LEVEL_OPTIONS = ["Primaire", "Collège", "Lycée", "Supérieur", "Adultes"] as const;

export const MODE_OPTIONS = ["À domicile", "En visio"] as const;

export const WEEK_DAY_OPTIONS = [
  { value: 1, label: "Lundi", short: "Lun" },
  { value: 2, label: "Mardi", short: "Mar" },
  { value: 3, label: "Mercredi", short: "Mer" },
  { value: 4, label: "Jeudi", short: "Jeu" },
  { value: 5, label: "Vendredi", short: "Ven" },
  { value: 6, label: "Samedi", short: "Sam" },
  { value: 0, label: "Dimanche", short: "Dim" },
] as const;

export const TIME_OPTIONS = [
  "08:00",
  "09:00",
  "10:00",
  "11:00",
  "12:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
  "18:00",
  "19:00",
  "20:00",
] as const;

/** Heures proposées par défaut quand un professeur active un jour. */
export const DEFAULT_DAY_TIMES = ["17:00", "18:00"];

export function weekDayLabel(day: number): string {
  return WEEK_DAY_OPTIONS.find((option) => option.value === day)?.label ?? "";
}

/** « 17:00 » devient « 17h00 ». */
export function formatHourLabel(time: string): string {
  const [hour, minute] = time.split(":");
  return `${hour}h${minute ?? "00"}`;
}
