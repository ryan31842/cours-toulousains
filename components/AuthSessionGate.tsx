"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { safeNextPath } from "@/lib/navigation";
import { useSession } from "./useSession";

type AuthSessionGateProps = { mode?: "any" | "teacher" };

/** Redirige un visiteur déjà connecté vers son espace (ou vers la page demandée). */
export default function AuthSessionGate({ mode = "any" }: AuthSessionGateProps) {
  const session = useSession();
  const router = useRouter();

  useEffect(() => {
    if (!session) return;
    if (mode === "teacher" && session.role !== "teacher") return;
    const next = safeNextPath(new URLSearchParams(window.location.search).get("next"));
    router.replace(next ?? (session.role === "teacher" ? "/prof/espace" : "/mes-cours"));
  }, [session, mode, router]);

  return null;
}

/** Message affiché sur la connexion prof quand un parent est connecté (ou arrive depuis son espace). */
export function ParentAccountNotice() {
  const session = useSession();
  const [fromQuery, setFromQuery] = useState(false);

  useEffect(() => {
    setFromQuery(new URLSearchParams(window.location.search).get("parent") === "1");
  }, []);

  if (!fromQuery && session?.role !== "parent") return null;

  return (
    <p className="notice notice-info">
      Vous êtes connecté(e) avec un compte parent. Utilisez vos identifiants professeur ci-dessous pour ouvrir
      l&apos;espace prof.
    </p>
  );
}
