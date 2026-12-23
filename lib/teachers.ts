export type Accent = "plum" | "terra" | "sage" | "sun";

export type DayAvailability = {
  /** 0 = dimanche, 1 = lundi, ... 6 = samedi */
  day: number;
  /** Heures de début, au format HH:MM (heure de Paris). */
  times: string[];
};

export type Teacher = {
  id: string;
  slug: string;
  firstName: string;
  lastName: string;
  subject: string;
  levels: string[];
  neighborhood: string;
  districts: string[];
  experienceYears: number;
  modes: string[];
  photo: string;
  accent: Accent;
  tagline: string;
  bio: string;
  highlights: string[];
  schedule: DayAvailability[];
};

export function teacherFullName(teacher: Pick<Teacher, "firstName" | "lastName">): string {
  return `${teacher.firstName} ${teacher.lastName}`;
}
