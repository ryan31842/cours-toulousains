import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getTeacherCv } from "@/lib/enseignants";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Connectez-vous à votre espace prof." }, { status: 401 });
  }
  if (user.role !== "teacher") {
    return NextResponse.json({ error: "Cet espace est réservé aux professeurs." }, { status: 403 });
  }

  const cv = await getTeacherCv(user.id);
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
