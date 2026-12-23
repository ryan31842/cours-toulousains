import { NextResponse, type NextRequest } from "next/server";
import { isAdminRequest } from "@/lib/admin";
import { getTeacherCvByAccountId } from "@/lib/enseignants";

/** Téléchargement du CV PDF d'un professeur, réservé à l'administration. */
export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: "Accès administrateur requis." }, { status: 401 });
  }
  const accountId = Number((await context.params).id);
  if (!Number.isInteger(accountId) || accountId <= 0) {
    return NextResponse.json({ error: "Professeur introuvable." }, { status: 400 });
  }

  const cv = await getTeacherCvByAccountId(accountId);
  if (!cv) {
    return NextResponse.json({ error: "Aucun CV PDF n'est enregistré." }, { status: 404 });
  }

  return new NextResponse(new Uint8Array(cv.data), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="CV-${cv.slug}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}
