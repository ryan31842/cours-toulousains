import { revalidatePath } from "next/cache";

/** Demande la régénération de tout le site statique (pages publiques et plan du site). */
export function revalidatePublicPages(): void {
  for (const [path, type] of [
    ["/", "layout"],
    ["/sitemap.xml", "page"],
  ] as const) {
    try {
      revalidatePath(path, type);
    } catch {
      // Hors d'une requête Next.js : rien à régénérer.
    }
  }
}

/** Demande la régénération de la fiche publique d'un professeur (créneaux, validation). */
export function revalidateTeacherPage(slug: string): void {
  try {
    revalidatePath(`/professeurs/${slug}`);
  } catch {
    // Hors d'une requête Next.js : rien à régénérer.
  }
}
