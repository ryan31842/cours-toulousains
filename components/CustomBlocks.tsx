import Link from "next/link";
import type { SiteBlock } from "@/lib/contentSchema";

/** Éléments ajoutés depuis l'administration (titre, texte, bouton facultatif). */
export default function CustomBlocks({ blocks }: { blocks: SiteBlock[] }) {
  const visibleBlocks = blocks.filter((block) => block.visible);
  if (visibleBlocks.length === 0) return null;

  return (
    <div className="site-blocks">
      {visibleBlocks.map((block, index) => (
        <article className="role-seo-card site-block" key={`${block.title}-${index}`}>
          <h2>{block.title}</h2>
          {block.body
            .split(/\n+/)
            .map((line) => line.trim())
            .filter(Boolean)
            .map((line, lineIndex) => (
              <p key={lineIndex}>{line}</p>
            ))}
          {block.ctaLabel && block.ctaHref ? (
            <div className="role-seo-actions">
              {block.ctaHref.startsWith("/") ? (
                <Link href={block.ctaHref} className="btn btn-primary">
                  {block.ctaLabel}
                </Link>
              ) : (
                <a href={block.ctaHref} className="btn btn-primary" target="_blank" rel="noopener noreferrer">
                  {block.ctaLabel}
                </a>
              )}
            </div>
          ) : null}
        </article>
      ))}
    </div>
  );
}
