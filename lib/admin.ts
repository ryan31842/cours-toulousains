import crypto from "node:crypto";
import type { NextRequest } from "next/server";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "cdc_admin";
export const ADMIN_SESSION_SECONDS = 12 * 60 * 60;

function configuredAdmin(): { email: string; password: string } {
  return {
    email: (process.env.ADMIN_EMAIL || "").trim().toLowerCase(),
    password: process.env.ADMIN_PASSWORD || "",
  };
}

/** Vrai si les identifiants administrateur sont configurés dans les variables d'environnement. */
export function isAdminConfigured(): boolean {
  const { email, password } = configuredAdmin();
  return Boolean(email && password);
}

/** Compare deux chaînes sans révéler leur longueur ni leur contenu par le temps de réponse. */
function safeEqual(left: string, right: string): boolean {
  const leftHash = crypto.createHash("sha256").update(left, "utf8").digest();
  const rightHash = crypto.createHash("sha256").update(right, "utf8").digest();
  return crypto.timingSafeEqual(leftHash, rightHash);
}

export function verifyAdminCredentials(email: string, password: string): boolean {
  const config = configuredAdmin();
  if (!config.email || !config.password) return false;
  const emailOk = safeEqual(email.trim().toLowerCase(), config.email);
  const passwordOk = safeEqual(password, config.password);
  return emailOk && passwordOk;
}

function signAdminPayload(payload: string, password: string): string {
  return crypto.createHmac("sha256", `cdc-admin-session:${password}`).update(payload).digest("hex");
}

/** Crée un jeton de session administrateur signé, valable 12 heures. */
export function createAdminSessionToken(): { value: string; maxAge: number } {
  const { password } = configuredAdmin();
  const expiresAt = Date.now() + ADMIN_SESSION_SECONDS * 1000;
  const payload = `admin:${expiresAt}`;
  return {
    value: `${expiresAt}.${signAdminPayload(payload, password)}`,
    maxAge: ADMIN_SESSION_SECONDS,
  };
}

export function verifyAdminSessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const { password } = configuredAdmin();
  if (!password) return false;
  const separator = token.indexOf(".");
  if (separator <= 0) return false;
  const expiresRaw = token.slice(0, separator);
  const signature = token.slice(separator + 1);
  const expiresAt = Number(expiresRaw);
  if (!Number.isFinite(expiresAt) || expiresAt <= Date.now()) return false;
  return safeEqual(signature, signAdminPayload(`admin:${expiresRaw}`, password));
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const store = await cookies();
  return verifyAdminSessionToken(store.get(ADMIN_COOKIE)?.value);
}

/** Vérifie la session administrateur à partir de la requête (routes API). */
export function isAdminRequest(request: NextRequest): boolean {
  return verifyAdminSessionToken(request.cookies.get(ADMIN_COOKIE)?.value);
}

export function adminCookieOptions(maxAge: number = ADMIN_SESSION_SECONDS) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}
