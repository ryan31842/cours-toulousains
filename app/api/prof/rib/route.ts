import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getTeacherAccountByUserId, setTeacherRib } from "@/lib/enseignants";
import { validateRib } from "@/lib/rib";

/** Enregistre le RIB du professeur connecté (ajout ou modification depuis l'espace prof). */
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

  const check = validateRib({ holder: body.holder, iban: body.iban, bic: body.bic });
  if (!check.ok) {
    return NextResponse.json({ error: check.error }, { status: 400 });
  }

  await setTeacherRib(account.id, check.rib);
  return NextResponse.json({
    ok: true,
    holder: check.rib.holder,
    iban: check.rib.iban,
    bic: check.rib.bic,
  });
}
