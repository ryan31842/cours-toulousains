"use client";

import { useEffect, useState } from "react";

export type SessionUser = { firstName: string; role: "parent" | "teacher"; unreadCount: number };
/** undefined : pas encore chargée ; null : visiteur non connecté. */
export type SessionState = SessionUser | null | undefined;

let current: SessionState = undefined;
let pending: Promise<SessionState> | null = null;
const listeners = new Set<(state: SessionState) => void>();

function apply(state: SessionState): void {
  current = state;
  for (const listener of listeners) listener(state);
}

/** Lit la session une seule fois par chargement de page, pour tous les composants. */
export function loadSession(): Promise<SessionState> {
  if (current !== undefined) return Promise.resolve(current);
  if (!pending) {
    pending = fetch("/api/auth/session", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : { user: null }))
      .then((data) => {
        const user = (data?.user ?? null) as SessionState;
        apply(user);
        return user;
      })
      .catch(() => null)
      .finally(() => {
        pending = null;
      });
  }
  return pending;
}

/** Met à jour la session côté navigateur (connexion ou déconnexion). */
export function setSession(state: SessionState): void {
  apply(state);
}

/** Recharge la session, par exemple après avoir marqué des notifications comme lues. */
export function refreshSession(): void {
  current = undefined;
  if (!pending) void loadSession();
}

export function useSession(): SessionState {
  const [state, setState] = useState<SessionState>(current);

  useEffect(() => {
    listeners.add(setState);
    if (current === undefined) {
      void loadSession();
    } else {
      setState(current);
    }
    return () => {
      listeners.delete(setState);
    };
  }, []);

  return state;
}
