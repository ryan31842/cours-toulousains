import { NextResponse, type NextRequest } from "next/server";
import { isAdminRequest } from "@/lib/admin";
import { saveSiteContent } from "@/lib/content";
import { revalidatePublicPages } from "@/lib/revalidate";

/** Enregistre les textes et les éléments ajoutés du site. */
export async function PUT(request: NextRequest) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: "Accès administrateur requis." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  try {
    const content = await saveSiteContent(body);
    revalidatePublicPages();
    return NextResponse.json({ ok: true, content });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Enregistrement impossible. Réessayez.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
