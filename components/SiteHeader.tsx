"use client";

import Link from "next/link";
import { Bell } from "./Icons";
import LogoutButton from "./LogoutButton";
import { setSession, useSession } from "./useSession";

export default function SiteHeader() {
  const session = useSession();
  const user = session ?? null;
  const isTeacher = user?.role === "teacher";
  const unread = isTeacher ? (user?.unreadCount ?? 0) : 0;
  const badge = unread > 9 ? "9+" : String(unread);

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href="/" className="brand" aria-label="Cours Toulousains, retour au choix de l'espace">
          <span className="brand-mark" aria-hidden="true">
            C
          </span>
          <span className="brand-name">
            Cours <em>Toulousains</em>
          </span>
        </Link>

        <nav className="header-nav" aria-label="Navigation principale">
          <Link href="/cours-particuliers">Cours particuliers</Link>
          <Link href="/clients#professeurs">Nos professeurs</Link>
          <Link href="/clients#fonctionnement" className="header-nav-how">
            Comment ça marche
          </Link>
          {isTeacher ? (
            <Link href="/prof/espace" className="header-nav-prof">
              Espace prof
              {unread > 0 ? <span className="header-count">{badge}</span> : null}
            </Link>
          ) : user ? (
            <Link href="/mes-cours">Mes cours</Link>
          ) : null}
        </nav>

        <div className="header-actions">
          {user ? (
            <>
              {isTeacher ? (
                <Link
                  href="/prof/espace"
                  className="header-bell"
                  aria-label={`Espace prof, ${unread} notification${unread > 1 ? "s" : ""} non lue${unread > 1 ? "s" : ""}`}
                >
                  <Bell size={20} />
                  {unread > 0 ? <span className="header-count">{badge}</span> : null}
                </Link>
              ) : null}
              <span className="header-hello">Bonjour, {user.firstName}</span>
              <LogoutButton onLoggedOut={() => setSession(null)} />
            </>
          ) : (
            <>
              <Link href="/connexion" className="btn btn-ghost btn-sm">
                Se connecter
              </Link>
              <Link href="/inscription" className="btn btn-dark btn-sm">
                Créer un compte
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
