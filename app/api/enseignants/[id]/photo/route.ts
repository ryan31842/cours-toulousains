import { NextResponse } from "next/server";
import { getTeacherPhoto } from "@/lib/enseignants";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const accountId = Number(id);
  if (!Number.isInteger(accountId) || accountId <= 0) {
    return NextResponse.json({ error: "Photo introuvable." }, { status: 404 });
  }

  const photo = await getTeacherPhoto(accountId);
  if (!photo) {
    return NextResponse.json({ error: "Photo introuvable." }, { status: 404 });
  }

  return new NextResponse(new Uint8Array(photo.data), {
    status: 200,
    headers: {
      "Content-Type": photo.mime,
      "Cache-Control": "public, max-age=300",
    },
  });
}
