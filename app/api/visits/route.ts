import { NextResponse, type NextRequest } from "next/server";
import { getVisitRequestMeta, recordSiteVisit } from "@/lib/visits";

/** Enregistre une visite (appelé par le navigateur à chaque page affichée) avec sa provenance. */
export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }
  const data = body as Record<string, unknown>;
  const meta = getVisitRequestMeta(request.headers);
  if (!meta.bot) {
    const host = request.headers.get("host") || request.nextUrl.host;
    await recordSiteVisit({
      path: data.path,
      visitorId: data.visitorId,
      referrer: data.referrer,
      utmSource: data.utmSource,
      siteHost: host,
      ip: meta.ip,
      city: meta.city,
      country: meta.country,
      device: meta.device,
      browser: meta.browser,
      os: meta.os,
      platform: data.platform,
      platformVersion: data.platformVersion,
      model: data.model,
      architecture: data.architecture,
      screen: data.screen,
    });
  }
  return NextResponse.json({ ok: true });
}
