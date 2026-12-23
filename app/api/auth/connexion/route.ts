import { NextResponse, type NextRequest } from "next/server";
import {
  SESSION_COOKIE,
  createSession,
  findUserByEmail,
  normalizeEmail,
  sessionCookieOptions,
  toUserRole,
  verifyPassword,
} from "@/lib/auth";

export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  const email = typeof body.email === "string" ? normalizeEmail(body.email) : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!email || !password) {
    return NextResponse.json({ error: "Renseignez votre email et votre mot de passe." }, { status: 400 });
  }

  const user = await findUserByEmail(email);
  if (!user || !user.password_hash || !verifyPassword(password, user.password_hash)) {
    return NextResponse.json({ error: "Email ou mot de passe incorrect." }, { status: 401 });
  }

  const token = await createSession(user.id);
  const role = toUserRole(user.role);
  const response = NextResponse.json({ ok: true, user: { firstName: user.first_name, role }, role });
  response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions());
  return response;
}
