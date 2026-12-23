import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getTeacherAccountByUserId, markNotificationsRead } from "@/lib/enseignants";

export async function POST() {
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

  await markNotificationsRead(account.id);
  return NextResponse.json({ ok: true });
}
