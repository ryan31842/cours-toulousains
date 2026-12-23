import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, createSession, createUser, normalizeEmail, sessionCookieOptions } from "@/lib/auth";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  const firstName = typeof body.firstName === "string" ? body.firstName.trim().replace(/\s+/g, " ") : "";
  const lastName = typeof body.lastName === "string" ? body.lastName.trim().replace(/\s+/g, " ") : "";
  const email = typeof body.email === "string" ? normalizeEmail(body.email) : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (firstName.length < 2 || firstName.length > 40) {
    return NextResponse.json({ error: "Indiquez votre prénom (2 caractères minimum)." }, { status: 400 });
  }
  if (lastName.length < 2 || lastName.length > 40) {
    return NextResponse.json({ error: "Indiquez votre nom (2 caractères minimum)." }, { status: 400 });
  }
  if (!EMAIL_PATTERN.test(email) || email.length > 254) {
    return NextResponse.json({ error: "Indiquez une adresse email valide." }, { status: 400 });
  }
  if (password.length < 8) {
    return NextResponse.json({ error: "Choisissez un mot de passe de 8 caractères minimum." }, { status: 400 });
  }
  if (password.length > 100) {
    return NextResponse.json({ error: "Le mot de passe est trop long." }, { status: 400 });
  }

  const user = await createUser({ firstName, lastName, email, password });
  if (!user) {
    return NextResponse.json({ error: "Un compte existe déjà avec cet email. Connectez-vous." }, { status: 409 });
  }

  const token = await createSession(user.id);
  const response = NextResponse.json({ ok: true, user: { firstName: user.firstName, role: user.role }, role: user.role });
  response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions());
  return response;
}
