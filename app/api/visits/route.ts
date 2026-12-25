import { NextResponse, type NextRequest } from "next/server";
import { recordSiteVisit } from "@/lib/visits";

/** Compte une visite anonyme (appelé par le navigateur à chaque page affichée). */
export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }
  await recordSiteVisit(body.path, body.visitorId);
  return NextResponse.json({ ok: true });
}
