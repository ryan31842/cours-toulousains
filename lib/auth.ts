import crypto from "node:crypto";
import { cookies } from "next/headers";
import { dbGet, dbRun, isConstraintError } from "./db";

export const SESSION_COOKIE = "cdc_session";
export const SESSION_MAX_AGE_SECONDS = 30 * 24 * 60 * 60;

export type UserRole = "parent" | "teacher";

export type SessionUser = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
  unreadCount: number;
};

type UserRow = {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  password_hash?: string;
  role?: string;
};

type SessionRow = {
  expires_at: string;
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  role?: string;
  unread_count?: number | bigint;
};

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function toUserRole(value: unknown): UserRole {
  return value === "teacher" ? "teacher" : "parent";
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, expectedHex] = stored.split(":");
  if (!salt || !expectedHex) return false;
  if (!/^[0-9a-f]+$/i.test(expectedHex)) return false;
  const expected = Buffer.from(expectedHex, "hex");
  const actual = crypto.scryptSync(password, salt, expected.length);
  if (actual.length !== expected.length) return false;
  return crypto.timingSafeEqual(actual, expected);
}

export async function findUserByEmail(email: string): Promise<UserRow | undefined> {
  return dbGet<UserRow>(
    "SELECT id, first_name, last_name, email, password_hash, role FROM users WHERE email = ? COLLATE NOCASE",
    [normalizeEmail(email)],
  );
}

export async function createUser(input: {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}): Promise<SessionUser | null> {
  const now = new Date().toISOString();
  try {
    const result = await dbRun(
      "INSERT INTO users (first_name, last_name, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, 'parent', ?)",
      [input.firstName, input.lastName, normalizeEmail(input.email), hashPassword(input.password), now],
    );
    return {
      id: result.lastInsertRowid,
      firstName: input.firstName,
      lastName: input.lastName,
      email: normalizeEmail(input.email),
      role: "parent",
      unreadCount: 0,
    };
  } catch (error) {
    if (isConstraintError(error)) return null;
    throw error;
  }
}

export async function createSession(userId: number): Promise<string> {
  const now = new Date();
  await dbRun("DELETE FROM sessions WHERE expires_at <= ?", [now.toISOString()]);
  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(now.getTime() + SESSION_MAX_AGE_SECONDS * 1000).toISOString();
  await dbRun("INSERT INTO sessions (token, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)", [
    token,
    userId,
    expiresAt,
    now.toISOString(),
  ]);
  return token;
}

export async function deleteSession(token: string): Promise<void> {
  await dbRun("DELETE FROM sessions WHERE token = ?", [token]);
}

export function sessionCookieOptions(maxAge: number = SESSION_MAX_AGE_SECONDS) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  // Le nombre de notifications non lues est calculé dans la même requête (un seul aller-retour base).
  const row = await dbGet<SessionRow>(
    `SELECT s.expires_at, u.id, u.first_name, u.last_name, u.email, u.role,
       (SELECT COUNT(*) FROM notifications n JOIN teacher_accounts t ON t.id = n.teacher_id
        WHERE t.user_id = u.id AND n.read_at IS NULL) AS unread_count
     FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token = ?`,
    [token],
  );

  if (!row) return null;
  if (new Date(row.expires_at).getTime() <= Date.now()) {
    await deleteSession(token);
    return null;
  }
  return {
    id: row.id,
    firstName: row.first_name,
    lastName: row.last_name,
    email: row.email,
    role: toUserRole(row.role),
    unreadCount: Number(row.unread_count ?? 0),
  };
}
