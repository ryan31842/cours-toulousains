import { NextResponse, type NextRequest } from "next/server";
import { isAdminRequest } from "@/lib/admin";
import { deleteTeacherAccount, setTeacherApproved } from "@/lib/enseignants";
import { revalidatePublicPages } from "@/lib/revalidate";

function parseAccountId(raw: string): number | null {
  const value = Number(raw);
  return Number.isInteger(value) && value > 0 ? value : null;
}

/** Valide ou retire la validation d'un professeur. */
export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: "Accès administrateur requis." }, { status: 401 });
  }
  const accountId = parseAccountId((await context.params).id);
  if (accountId === null) {
    return NextResponse.json({ error: "Professeur introuvable." }, { status: 400 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }
  if (typeof body.approved !== "boolean") {
    return NextResponse.json({ error: "Valeur invalide." }, { status: 400 });
  }

  const updated = await setTeacherApproved(accountId, body.approved);
  if (!updated) {
    return NextResponse.json({ error: "Professeur introuvable." }, { status: 404 });
  }
  revalidatePublicPages();
  return NextResponse.json({ ok: true, approved: body.approved });
}

/** Supprime définitivement un professeur. */
export async function DELETE(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: "Accès administrateur requis." }, { status: 401 });
  }
  const accountId = parseAccountId((await context.params).id);
  if (accountId === null) {
    return NextResponse.json({ error: "Professeur introuvable." }, { status: 400 });
  }

  const deleted = await deleteTeacherAccount(accountId);
  if (!deleted) {
    return NextResponse.json({ error: "Professeur introuvable." }, { status: 404 });
  }
  revalidatePublicPages();
  return NextResponse.json({ ok: true });
}
