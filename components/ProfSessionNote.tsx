"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "./useSession";

/** Renvoie un professeur déjà connecté vers son espace. */
export function TeacherRedirect() {
  const session = useSession();
  const router = useRouter();

  useEffect(() => {
    if (session?.role === "teacher") router.replace("/prof/espace");
  }, [session, router]);

  return null;
}

/** Note affichée aux parents connectés qui ouvrent le parcours professeur. */
export function ParentNote() {
  const session = useSession();
  if (!session || session.role !== "parent") return null;

  return (
    <p className="notice notice-info onboarding-parent-note">
      Vous êtes actuellement connecté(e) en tant que parent ({session.firstName}). En terminant ce parcours, votre
      session basculera vers votre nouvel espace professeur.
    </p>
  );
}
