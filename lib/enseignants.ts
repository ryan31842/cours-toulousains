import crypto from "node:crypto";
import { hashPassword, normalizeEmail, type SessionUser } from "./auth";
import { cachedRead, invalidateCache } from "./cache";
import { blobToBuffer, bufferToBlob, dbAll, dbGet, dbRun, dbTransaction, isConstraintError } from "./db";
import { validateRib, type Rib } from "./rib";
import { LEVEL_OPTIONS, MODE_OPTIONS, TIME_OPTIONS, WEEK_DAY_OPTIONS } from "./teacherOptions";
import type { Accent, DayAvailability, Teacher } from "./teachers";
import { formatLongSlot } from "./time";

export type TeacherAccountRow = {
  id: number;
  user_id: number;
  email: string;
  slug: string;
  first_name: string;
  last_name: string;
  subject: string;
  levels_json: string;
  modes_json: string;
  neighborhood: string;
  districts_json: string;
  diplomas: string;
  experience_years: number;
  cv_summary: string;
  cv_name: string | null;
  schedule_json: string;
  rib_holder: string | null;
  rib_iban: string | null;
  rib_bic: string | null;
  notifications_enabled: number;
  approved: number;
  created_at: string;
  updated_at: string;
  has_cv: number;
  has_photo: number;
};

export type NotificationRow = {
  id: number;
  teacher_id: number;
  booking_id: string;
  title: string;
  body: string;
  created_at: string;
  read_at: string | null;
};

const ACCOUNT_COLUMNS = `id, user_id, email, slug, first_name, last_name, subject, levels_json, modes_json,
  neighborhood, districts_json, diplomas, experience_years, cv_summary, cv_name, schedule_json,
  rib_holder, rib_iban, rib_bic,
  notifications_enabled, approved, created_at, updated_at,
  CASE WHEN cv_data IS NULL THEN 0 ELSE 1 END AS has_cv,
  CASE WHEN photo_data IS NULL THEN 0 ELSE 1 END AS has_photo`;

const TEACHER_CACHE_PREFIX = "teacher:";
// Les pages publiques sont statiques : les fiches sont relues en base à chaque rendu
// (build ou régénération après validation). Les lectures simultanées sont mutualisées.
const TEACHER_CACHE = { freshSeconds: 0, staleSeconds: 0 };

const ACCENTS: Accent[] = ["plum", "terra", "sage", "sun"];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_PHOTO_BYTES = 600 * 1024;
const MAX_CV_BYTES = 2 * 1024 * 1024;

function parseJsonArray<T>(value: string): T[] {
  try {
    const parsed = JSON.parse(value) as unknown;
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

export function parseScheduleJson(json: string): DayAvailability[] {
  const raw = parseJsonArray<{ day?: unknown; times?: unknown }>(json);
  return raw.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    if (typeof item.day !== "number" || !Array.isArray(item.times)) return [];
    const times = item.times.filter((time): time is string => typeof time === "string");
    if (times.length === 0) return [];
    return [{ day: item.day, times }];
  });
}

function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function teacherInitials(firstName: string, lastName: string): string {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}

export function rowToTeacher(row: TeacherAccountRow): Teacher {
  const levels = parseJsonArray<string>(row.levels_json);
  const modes = parseJsonArray<string>(row.modes_json);
  const districts = parseJsonArray<string>(row.districts_json);
  const schedule = parseScheduleJson(row.schedule_json);
  const subjectLower = row.subject.toLowerCase();
  const formatPhrase =
    modes.includes("En visio") && modes.includes("À domicile")
      ? "à domicile ou en visio"
      : modes.includes("En visio")
        ? "en visio"
        : "à domicile";

  return {
    id: `prof-${row.id}`,
    slug: row.slug,
    firstName: row.first_name,
    lastName: row.last_name,
    subject: row.subject,
    levels,
    neighborhood: row.neighborhood,
    districts: districts.length > 0 ? districts : [row.neighborhood],
    experienceYears: row.experience_years,
    modes,
    photo: row.has_photo ? `/api/enseignants/${row.id}/photo` : "",
    accent: ACCENTS[row.id % ACCENTS.length],
    tagline: `Cours de ${subjectLower} ${formatPhrase}, à Toulouse.`,
    bio: row.cv_summary,
    highlights: [
      row.diplomas,
      `${row.experience_years} an${row.experience_years > 1 ? "s" : ""} d'expérience`,
    ],
    schedule,
  };
}

function teacherIdNumber(id: string): number | null {
  const match = /^prof-(\d+)$/.exec(id);
  if (!match) return null;
  const value = Number(match[1]);
  return Number.isInteger(value) && value > 0 ? value : null;
}

/** Professeurs validés par l'administration, visibles par les parents. */
export async function listApprovedTeachers(): Promise<Teacher[]> {
  return cachedRead(`${TEACHER_CACHE_PREFIX}list`, TEACHER_CACHE, async () => {
    const rows = await dbAll<TeacherAccountRow>(
      `SELECT ${ACCOUNT_COLUMNS} FROM teacher_accounts WHERE approved = 1 ORDER BY id ASC`,
    );
    return rows.map(rowToTeacher);
  });
}

/** Fiche publique d'un professeur : uniquement s'il est validé. */
export async function findTeacherBySlug(slug: string): Promise<Teacher | undefined> {
  return cachedRead(`${TEACHER_CACHE_PREFIX}slug:${slug}`, TEACHER_CACHE, async () => {
    const row = await dbGet<TeacherAccountRow>(
      `SELECT ${ACCOUNT_COLUMNS} FROM teacher_accounts WHERE slug = ? AND approved = 1`,
      [slug],
    );
    return row ? rowToTeacher(row) : undefined;
  });
}

/** Professeur réservable : uniquement s'il est validé par l'administration. */
export async function findApprovedTeacherById(id: string): Promise<Teacher | undefined> {
  const accountId = teacherIdNumber(id);
  if (accountId === null) return undefined;
  const row = await dbGet<TeacherAccountRow>(
    `SELECT ${ACCOUNT_COLUMNS} FROM teacher_accounts WHERE id = ? AND approved = 1`,
    [accountId],
  );
  return row ? rowToTeacher(row) : undefined;
}

/** Professeur pour l'historique des réservations (même si la validation a été retirée). */
export async function findTeacherById(id: string): Promise<Teacher | undefined> {
  const accountId = teacherIdNumber(id);
  if (accountId === null) return undefined;
  const row = await dbGet<TeacherAccountRow>(`SELECT ${ACCOUNT_COLUMNS} FROM teacher_accounts WHERE id = ?`, [accountId]);
  return row ? rowToTeacher(row) : undefined;
}

/** Tous les comptes professeurs, pour le tableau de bord administrateur (en attente puis validés). */
export async function listTeacherAccountsForAdmin(): Promise<TeacherAccountRow[]> {
  return dbAll<TeacherAccountRow>(
    `SELECT ${ACCOUNT_COLUMNS} FROM teacher_accounts ORDER BY approved ASC, created_at DESC, id DESC`,
  );
}

/** Valide ou retire la validation d'un professeur. */
export async function setTeacherApproved(accountId: number, approved: boolean): Promise<boolean> {
  const existing = await dbGet<{ id: number }>("SELECT id FROM teacher_accounts WHERE id = ?", [accountId]);
  if (!existing) return false;
  await dbRun("UPDATE teacher_accounts SET approved = ?, updated_at = ? WHERE id = ?", [
    approved ? 1 : 0,
    new Date().toISOString(),
    accountId,
  ]);
  invalidateCache(TEACHER_CACHE_PREFIX);
  return true;
}

/** Supprime définitivement une fiche professeur, son compte et ses notifications. */
export async function deleteTeacherAccount(accountId: number): Promise<boolean> {
  const account = await dbGet<{ id: number; user_id: number }>(
    "SELECT id, user_id FROM teacher_accounts WHERE id = ?",
    [accountId],
  );
  if (!account) return false;
  await dbTransaction(async (tx) => {
    await tx.execute({ sql: "DELETE FROM notifications WHERE teacher_id = ?", args: [account.id] });
    await tx.execute({ sql: "DELETE FROM teacher_accounts WHERE id = ?", args: [account.id] });
    await tx.execute({ sql: "DELETE FROM sessions WHERE user_id = ?", args: [account.user_id] });
    await tx.execute({ sql: "DELETE FROM users WHERE id = ?", args: [account.user_id] });
  });
  invalidateCache(TEACHER_CACHE_PREFIX);
  return true;
}

/** CV PDF d'un professeur, consultable par l'administration. */
export async function getTeacherCvByAccountId(
  accountId: number,
): Promise<{ data: Buffer; slug: string; name: string | null } | null> {
  const row = await dbGet<{ cv_data: unknown; slug: string; cv_name: string | null }>(
    "SELECT cv_data, slug, cv_name FROM teacher_accounts WHERE id = ? AND cv_data IS NOT NULL",
    [accountId],
  );
  return row ? { data: blobToBuffer(row.cv_data), slug: row.slug, name: row.cv_name } : null;
}

/** Vrai si un compte professeur est validé (utilisé pour l'accès à la photo). */
export async function isTeacherApproved(accountId: number): Promise<boolean> {
  const row = await dbGet<{ approved: number }>("SELECT approved FROM teacher_accounts WHERE id = ?", [accountId]);
  return Boolean(row?.approved);
}

export async function getTeacherAccountByUserId(userId: number): Promise<TeacherAccountRow | undefined> {
  return dbGet<TeacherAccountRow>(`SELECT ${ACCOUNT_COLUMNS} FROM teacher_accounts WHERE user_id = ?`, [userId]);
}

export async function setTeacherNotifications(teacherAccountId: number, enabled: boolean): Promise<void> {
  await dbRun("UPDATE teacher_accounts SET notifications_enabled = ?, updated_at = ? WHERE id = ?", [
    enabled ? 1 : 0,
    new Date().toISOString(),
    teacherAccountId,
  ]);
}

/** Enregistre ou remplace le RIB du professeur (visible seulement par lui et l'administration). */
export async function setTeacherRib(accountId: number, rib: Rib): Promise<void> {
  await dbRun("UPDATE teacher_accounts SET rib_holder = ?, rib_iban = ?, rib_bic = ?, updated_at = ? WHERE id = ?", [
    rib.holder || null,
    rib.iban || null,
    rib.bic,
    new Date().toISOString(),
    accountId,
  ]);
}

export async function getTeacherCv(userId: number): Promise<{ data: Buffer; slug: string } | null> {
  const row = await dbGet<{ cv_data: unknown; slug: string }>(
    "SELECT cv_data, slug FROM teacher_accounts WHERE user_id = ? AND cv_data IS NOT NULL",
    [userId],
  );
  return row ? { data: blobToBuffer(row.cv_data), slug: row.slug } : null;
}

export async function getTeacherPhoto(accountId: number): Promise<{ data: Buffer; mime: string } | null> {
  const row = await dbGet<{ photo_data: unknown; photo_mime: string | null }>(
    "SELECT photo_data, photo_mime FROM teacher_accounts WHERE id = ? AND photo_data IS NOT NULL",
    [accountId],
  );
  if (!row) return null;
  return { data: blobToBuffer(row.photo_data), mime: row.photo_mime || "image/jpeg" };
}

export async function getNotificationsForTeacher(teacherAccountId: number): Promise<NotificationRow[]> {
  return dbAll<NotificationRow>(
    "SELECT * FROM notifications WHERE teacher_id = ? ORDER BY created_at DESC, id DESC LIMIT 30",
    [teacherAccountId],
  );
}

export async function markNotificationsRead(teacherAccountId: number): Promise<void> {
  await dbRun("UPDATE notifications SET read_at = ? WHERE teacher_id = ? AND read_at IS NULL", [
    new Date().toISOString(),
    teacherAccountId,
  ]);
}

/** Crée une notification pour le professeur quand un cours est confirmé et payé. */
export async function notifyTeacherOnBooking(booking: {
  id: string;
  user_id: number;
  teacher_id: string;
  start_at: string;
}): Promise<void> {
  const accountId = teacherIdNumber(booking.teacher_id);
  if (accountId === null) return;

  const account = await dbGet<{ id: number; notifications_enabled: number; subject: string }>(
    "SELECT id, notifications_enabled, subject FROM teacher_accounts WHERE id = ?",
    [accountId],
  );
  if (!account || !account.notifications_enabled) return;

  const client = await dbGet<{ first_name: string; last_name: string }>(
    "SELECT first_name, last_name FROM users WHERE id = ?",
    [booking.user_id],
  );
  if (!client) return;

  const clientName = `${client.first_name} ${client.last_name}`;
  const title = `Nouveau client : ${clientName}`;
  const body = `Cours de ${account.subject.toLowerCase()} réservé et payé pour le ${formatLongSlot(
    new Date(booking.start_at).toISOString(),
  )}.`;

  await dbRun(
    "INSERT OR IGNORE INTO notifications (teacher_id, booking_id, title, body, created_at) VALUES (?, ?, ?, ?, ?)",
    [account.id, booking.id, title, body, new Date().toISOString()],
  );
}

type SignupOk = { ok: true; user: SessionUser };
type SignupError = { ok: false; status: number; error: string };

function fail(status: number, error: string): SignupError {
  return { ok: false, status, error };
}

function clean(value: unknown): string {
  return typeof value === "string" ? value.trim().replace(/[ \t]+/g, " ") : "";
}

function uniqueAllowed<T extends string>(value: unknown, allowed: readonly T[]): T[] {
  if (!Array.isArray(value)) return [];
  const allowedSet = new Set<string>(allowed);
  const result: T[] = [];
  for (const item of value) {
    if (typeof item !== "string" || !allowedSet.has(item)) continue;
    if (!result.includes(item as T)) result.push(item as T);
  }
  return result;
}

function decodeImageDataUrl(value: unknown): { data: Buffer; mime: string } | SignupError | null {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value !== "string") return fail(400, "La photo de profil est invalide.");
  const match = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=\s]+)$/.exec(value);
  if (!match) return fail(400, "La photo doit être une image JPG, PNG ou WebP.");
  const data = Buffer.from(match[2].replace(/\s+/g, ""), "base64");
  if (data.length === 0) return fail(400, "La photo de profil est vide.");
  if (data.length > MAX_PHOTO_BYTES) return fail(400, "La photo de profil est trop lourde (600 Ko maximum).");
  return { data, mime: match[1] };
}

function decodeCvFile(value: unknown): { data: Buffer; name: string } | SignupError | null {
  if (value === null || value === undefined) return null;
  if (typeof value !== "object") return fail(400, "Le fichier CV est invalide.");
  const file = value as { name?: unknown; dataBase64?: unknown };
  if (typeof file.dataBase64 !== "string" || file.dataBase64.trim() === "") {
    return fail(400, "Le fichier CV est vide.");
  }
  const data = Buffer.from(file.dataBase64.replace(/\s+/g, ""), "base64");
  if (data.length === 0) return fail(400, "Le fichier CV est vide.");
  if (data.length > MAX_CV_BYTES) return fail(400, "Le CV PDF ne doit pas dépasser 2 Mo.");
  if (data.subarray(0, 5).toString("latin1") !== "%PDF-") {
    return fail(400, "Le CV doit être un fichier PDF valide.");
  }
  const rawName = typeof file.name === "string" ? file.name.trim() : "CV.pdf";
  const name = rawName.replace(/[^\w.\-() ]+/g, "_").slice(0, 120) || "CV.pdf";
  return { data, name };
}

/**
 * Crée le compte professeur complet (utilisateur + fiche + CV + emploi du temps)
 * après le parcours d'inscription étape par étape.
 */
export async function createTeacherAccount(raw: unknown): Promise<SignupOk | SignupError> {
  if (!raw || typeof raw !== "object") return fail(400, "Requête invalide.");
  const input = raw as Record<string, unknown>;

  const firstName = clean(input.firstName);
  const lastName = clean(input.lastName);
  const email = typeof input.email === "string" ? normalizeEmail(input.email) : "";
  const password = typeof input.password === "string" ? input.password : "";
  const subject = clean(input.subject);
  const diplomas = clean(input.diplomas);
  const cvSummary = typeof input.cvSummary === "string" ? input.cvSummary.trim() : "";
  const neighborhood = clean(input.neighborhood);
  const experienceYears = Number(input.experienceYears);
  const levels = uniqueAllowed(input.levels, LEVEL_OPTIONS);
  const modes = uniqueAllowed(input.modes, MODE_OPTIONS);

  if (firstName.length < 2 || firstName.length > 40) {
    return fail(400, "Indiquez votre prénom (2 caractères minimum).");
  }
  if (lastName.length < 2 || lastName.length > 40) {
    return fail(400, "Indiquez votre nom (2 caractères minimum).");
  }
  if (diplomas.length < 2 || diplomas.length > 120) {
    return fail(400, "Indiquez votre diplôme principal (étape CV).");
  }
  if (!Number.isInteger(experienceYears) || experienceYears < 0 || experienceYears > 60) {
    return fail(400, "Indiquez un nombre d'années d'expérience entre 0 et 60 (étape CV).");
  }
  if (cvSummary.length < 20 || cvSummary.length > 2000) {
    return fail(400, "Présentez votre parcours en 20 à 2000 caractères (étape CV).");
  }
  if (subject.length < 2 || subject.length > 60) {
    return fail(400, "Indiquez la matière principale que vous enseignez (étape Professions).");
  }
  if (levels.length === 0) {
    return fail(400, "Choisissez au moins un niveau (étape Professions).");
  }
  if (modes.length === 0) {
    return fail(400, "Choisissez au moins un format de cours (étape Professions).");
  }
  if (neighborhood.length < 2 || neighborhood.length > 100) {
    return fail(400, "Indiquez vos quartiers ou votre secteur à Toulouse (étape Professions).");
  }
  if (!EMAIL_PATTERN.test(email) || email.length > 254) {
    return fail(400, "Indiquez une adresse email valide (étape Email).");
  }
  if (password.length < 8 || password.length > 100) {
    return fail(400, "Choisissez un mot de passe de 8 caractères minimum (étape Email).");
  }
  if (input.notificationsEnabled !== true) {
    return fail(400, "Activez vos notifications pour finaliser votre inscription.");
  }

  // RIB du professeur : sert uniquement à verser la rémunération.
  const ribCheck = validateRib({ holder: input.ribHolder, iban: input.ribIban, bic: input.ribBic });
  if (!ribCheck.ok) {
    return fail(400, `Étape RIB : ${ribCheck.error}`);
  }
  const rib = ribCheck.rib;

  // Emploi du temps hebdomadaire.
  const rawSchedule = Array.isArray(input.schedule) ? input.schedule : [];
  const allowedTimes = new Set<string>(TIME_OPTIONS);
  const allowedDays = new Set<number>(WEEK_DAY_OPTIONS.map((day) => day.value));
  const scheduleMap = new Map<number, Set<string>>();
  for (const item of rawSchedule) {
    if (!item || typeof item !== "object") return fail(400, "L'emploi du temps est invalide (étape Emploi du temps).");
    const entry = item as { day?: unknown; times?: unknown };
    if (typeof entry.day !== "number" || !allowedDays.has(entry.day) || !Array.isArray(entry.times)) {
      return fail(400, "L'emploi du temps est invalide (étape Emploi du temps).");
    }
    const set = scheduleMap.get(entry.day) ?? new Set<string>();
    for (const time of entry.times) {
      if (typeof time !== "string" || !allowedTimes.has(time)) {
        return fail(400, "Une heure choisie dans l'emploi du temps n'est pas valide.");
      }
      set.add(time);
    }
    scheduleMap.set(entry.day, set);
  }
  const schedule: DayAvailability[] = WEEK_DAY_OPTIONS.map((day) => ({
    day: day.value,
    times: Array.from(scheduleMap.get(day.value) ?? []).sort(),
  })).filter((day) => day.times.length > 0);
  if (schedule.length === 0) {
    return fail(400, "Choisissez au moins un jour et une heure dans votre emploi du temps.");
  }

  const photo = decodeImageDataUrl(input.photoDataUrl);
  if (photo && "ok" in photo) return photo;
  if (!photo) return fail(400, "Ajoutez votre photo de profil (étape CV). Elle est obligatoire.");
  const cv = decodeCvFile(input.cvFile);
  if (cv && "ok" in cv) return cv;

  const existing = await dbGet<{ id: number }>("SELECT id FROM users WHERE email = ? COLLATE NOCASE", [email]);
  if (existing) {
    return fail(409, "Un compte existe déjà avec cet email. Modifiez l'adresse email à l'étape 4.");
  }

  const districts = neighborhood
    .split(/[,/]/)
    .map((part) => part.trim())
    .filter(Boolean)
    .slice(0, 6);
  const districtsFinal = districts.length > 0 ? districts : [neighborhood];

  try {
    const result = await dbTransaction(async (tx) => {
      const now = new Date().toISOString();
      const userResult = await tx.execute({
        sql: "INSERT INTO users (first_name, last_name, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, 'teacher', ?)",
        args: [firstName, lastName, email, hashPassword(password), now],
      });
      const userId = Number(userResult.lastInsertRowid ?? 0);

      const slugBase = slugify(`${firstName} ${lastName}`) || "prof";
      const tempSlug = `${slugBase}-${crypto.randomBytes(6).toString("hex")}`;
      const accountResult = await tx.execute({
        sql: `INSERT INTO teacher_accounts
            (user_id, email, slug, first_name, last_name, subject, levels_json, modes_json, neighborhood,
             districts_json, diplomas, experience_years, cv_summary, cv_data, cv_name, cv_mime,
             photo_data, photo_mime, schedule_json, rib_holder, rib_iban, rib_bic,
             notifications_enabled, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`,
        args: [
          userId,
          email,
          tempSlug,
          firstName,
          lastName,
          subject,
          JSON.stringify(levels),
          JSON.stringify(modes),
          neighborhood,
          JSON.stringify(districtsFinal),
          diplomas,
          experienceYears,
          cvSummary,
          cv ? bufferToBlob(cv.data) : null,
          cv ? cv.name : null,
          cv ? "application/pdf" : null,
          bufferToBlob(photo.data),
          photo.mime,
          JSON.stringify(schedule),
          rib.holder || null,
          rib.iban || null,
          rib.bic,
          now,
          now,
        ],
      });
      const accountId = Number(accountResult.lastInsertRowid ?? 0);
      await tx.execute({
        sql: "UPDATE teacher_accounts SET slug = ? WHERE id = ?",
        args: [`${slugBase}-${accountId}`, accountId],
      });
      return { userId };
    });

    invalidateCache(TEACHER_CACHE_PREFIX);
    return {
      ok: true,
      user: { id: result.userId, firstName, lastName, email, role: "teacher", unreadCount: 0 },
    };
  } catch (error) {
    if (isConstraintError(error)) {
      return fail(409, "Un compte existe déjà avec cet email. Modifiez l'adresse email à l'étape 4.");
    }
    throw error;
  }
}
