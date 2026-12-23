/** N'accepte qu'un chemin interne, pour éviter les redirections ouvertes. */
export function safeNextPath(value: string | string[] | undefined | null): string | null {
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw) return null;
  const path = raw.trim();
  if (!path.startsWith("/") || path.startsWith("//") || path.startsWith("/api")) return null;
  return path;
}
