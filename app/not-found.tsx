import type { Metadata } from "next";
import Link from "next/link";
import { Sparkles } from "@/components/Icons";

export const metadata: Metadata = {
  title: "Page introuvable",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <div className="container page-shell">
      <div className="simple-card">
        <span className="simple-icon">
          <Sparkles size={28} />
        </span>
        <p className="eyebrow">Erreur 404</p>
        <h1>
          Cette page a fait <em>l&apos;école buissonnière.</em>
        </h1>
        <p>Le professeur ou la page que vous cherchez n&apos;existe pas. Revenez à l&apos;accueil pour trouver le bon prof.</p>
        <Link href="/" className="btn btn-primary btn-lg">
          Retour à l&apos;accueil
        </Link>
      </div>
    </div>
  );
}
