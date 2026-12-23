import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, createSession, sessionCookieOptions } from "@/lib/auth";
import { createTeacherAccount } from "@/lib/enseignants";

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  const result = await createTeacherAccount(body);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  const token = await createSession(result.user.id);
  const response = NextResponse.json({
    ok: true,
    redirect: "/prof/espace?bienvenue=1",
    user: { firstName: result.user.firstName, role: result.user.role },
  });
  response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions());
  return response;
}
