import { NextResponse, type NextRequest } from "next/server";
import { isAdminRequest } from "@/lib/admin";
import { getTeacherPhoto, isTeacherApproved } from "@/lib/enseignants";

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const accountId = Number(id);
  if (!Number.isInteger(accountId) || accountId <= 0) {
    return NextResponse.json({ error: "Photo introuvable." }, { status: 404 });
  }

  const photo = await getTeacherPhoto(accountId);
  if (!photo) {
    return NextResponse.json({ error: "Photo introuvable." }, { status: 404 });
  }

  // Une photo de professeur non validé n'est visible que par l'administration.
  const approved = await isTeacherApproved(accountId);
  if (!approved && !isAdminRequest(request)) {
    return NextResponse.json({ error: "Photo introuvable." }, { status: 404 });
  }

  return new NextResponse(new Uint8Array(photo.data), {
    status: 200,
    headers: {
      "Content-Type": photo.mime,
      "Cache-Control": approved
        ? "public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800"
        : "private, no-store",
    },
  });
}
