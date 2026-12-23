import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getTeacherAccountByUserId, setTeacherNotifications } from "@/lib/enseignants";

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Connectez-vous à votre espace prof." }, { status: 401 });
  }
  if (user.role !== "teacher") {
    return NextResponse.json({ error: "Cet espace est réservé aux professeurs." }, { status: 403 });
  }

  const account = await getTeacherAccountByUserId(user.id);
  if (!account) {
    return NextResponse.json({ error: "Fiche professeur introuvable." }, { status: 404 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }
  if (typeof body.enabled !== "boolean") {
    return NextResponse.json({ error: "Valeur invalide." }, { status: 400 });
  }

  await setTeacherNotifications(account.id, body.enabled);
  return NextResponse.json({ ok: true, enabled: body.enabled });
}
