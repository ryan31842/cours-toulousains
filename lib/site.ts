/** Construit l'URL publique du site à partir de la requête (ou de NEXT_PUBLIC_SITE_URL). */
export function getRequestOrigin(headers: Headers): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "");
  if (configured) return configured;

  const forwardedHost = headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const host = forwardedHost || headers.get("host") || "localhost:3000";
  const forwardedProto = headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const isLocal = host.startsWith("localhost") || host.startsWith("127.");
  const proto = forwardedProto || (isLocal ? "http" : "https");
  return `${proto}://${host}`;
}
