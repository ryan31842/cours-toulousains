"use client";

import Link from "next/link";
import { ArrowRight } from "./Icons";
import { useSession } from "./useSession";

/** Bandeau « Vous êtes connecté(e) » de l'accueil, complété après le chargement de la page statique. */
export default function ConnectedBanner() {
  const user = useSession();
  if (!user) return null;
  const isTeacher = user.role === "teacher";

  return (
    <div className="role-connected">
      <span>Vous êtes connecté(e) en tant que {user.firstName}.</span>
      <Link href={isTeacher ? "/prof/espace" : "/mes-cours"} className="btn btn-dark btn-sm">
        {isTeacher ? "Ouvrir mon espace prof" : "Ouvrir mon espace parent"}
        <ArrowRight size={16} />
      </Link>
    </div>
  );
}
