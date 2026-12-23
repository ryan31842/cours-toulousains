import { COURSE_DURATION_MINUTES } from "./constants";
import type { Teacher } from "./teachers";
import {
  addDaysToDateKey,
  formatDayLabelParis,
  formatTimeParis,
  getParisDateKey,
  parisLocalToUtc,
  weekdayOfDateKey,
} from "./time";

/** Délai minimum avant un cours pour pouvoir le réserver. */
export const BOOKING_LEAD_MS = 60 * 60 * 1000;
export const SCHEDULE_DAYS = 14;

export type SlotOption = {
  id: string;
  startISO: string;
  dateKey: string;
  dayLabel: string;
  timeLabel: string;
  endTimeLabel: string;
};

export type SlotView = SlotOption & { available: boolean };

export function makeSlotId(teacherId: string, startMs: number): string {
  return `${teacherId}_${startMs}`;
}

/** Génère les créneaux des 14 prochains jours pour un professeur. */
export function generateSlots(teacher: Teacher, now: Date = new Date()): SlotOption[] {
  const todayKey = getParisDateKey(now);
  const earliest = now.getTime() + BOOKING_LEAD_MS;
  const durationMs = COURSE_DURATION_MINUTES * 60 * 1000;
  const slots: SlotOption[] = [];

  for (let offset = 0; offset < SCHEDULE_DAYS; offset += 1) {
    const dateKey = addDaysToDateKey(todayKey, offset);
    const weekday = weekdayOfDateKey(dateKey);
    const availability = teacher.schedule.find((item) => item.day === weekday);
    if (!availability) continue;

    for (const time of availability.times) {
      const start = parisLocalToUtc(dateKey, time);
      if (start.getTime() < earliest) continue;
      const end = new Date(start.getTime() + durationMs);
      slots.push({
        id: makeSlotId(teacher.id, start.getTime()),
        startISO: start.toISOString(),
        dateKey,
        dayLabel: formatDayLabelParis(start.toISOString()),
        timeLabel: formatTimeParis(start.toISOString()),
        endTimeLabel: formatTimeParis(end.toISOString()),
      });
    }
  }

  return slots.sort((a, b) => a.startISO.localeCompare(b.startISO));
}

/** Retrouve un créneau encore réservable à partir de son identifiant. */
export function findBookableSlot(teacher: Teacher, slotId: string, now: Date = new Date()): SlotOption | undefined {
  const separator = slotId.lastIndexOf("_");
  if (separator === -1) return undefined;
  if (slotId.slice(0, separator) !== teacher.id) return undefined;
  return generateSlots(teacher, now).find((slot) => slot.id === slotId);
}
