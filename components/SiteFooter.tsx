import Link from "next/link";
import AdminLoginForm from "./AdminLoginForm";
import { isAdminAuthenticated } from "@/lib/admin";
import { CONTACT_EMAIL } from "@/lib/constants";
import { LockIcon, Mail } from "./Icons";

export default async function SiteFooter() {
  const adminConnected = await isAdminAuthenticated();

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link href="/" className="brand" aria-label="Cours Toulousains, accueil">
              <span className="brand-mark" aria-hidden="true">
                C
              </span>
              <span className="brand-name">
                Cours <em>Toulousains</em>
              </span>
            </Link>
            <p>
              Cours Toulousains : des cours particuliers simples et abordables à Toulouse. Choisissez votre professeur,
              réservez son créneau, c&apos;est parti.
            </p>
          </div>

          <div className="footer-col">
            <h4>Découvrir</h4>
            <ul>
              <li>
                <Link href="/clients#professeurs">Nos professeurs</Link>
              </li>
              <li>
                <Link href="/clients#fonctionnement">Comment ça marche</Link>
              </li>
              <li>
                <Link href="/clients#tarif">Le tarif</Link>
              </li>
              <li>
                <Link href="/prof">Devenir professeur</Link>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Espace parent</h4>
            <ul>
              <li>
                <Link href="/connexion">Se connecter</Link>
              </li>
              <li>
                <Link href="/inscription">Créer un compte</Link>
              </li>
              <li>
                <Link href="/mes-cours">Mes cours</Link>
              </li>
              <li>
                <Link href="/prof/connexion">Espace prof</Link>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Contact</h4>
            <ul>
              <li className="footer-contact">
                <Mail size={17} />
                <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
              </li>
              <li>Toulouse, Haute-Garonne</li>
              <li>Réponse sous 24 h ouvrées</li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Cours Toulousains · Cours particuliers à Toulouse</span>
          <span>Fait avec soin pour les familles toulousaines.</span>
        </div>

        <div className="footer-admin" id="admin">
          {adminConnected ? (
            <div className="footer-admin-connected">
              <span>
                <strong>Administration</strong> · session ouverte
              </span>
              <div className="footer-admin-connected-actions">
                <Link href="/admin" className="footer-admin-link">
                  Tableau de bord
                </Link>
                <form action="/api/admin/deconnexion" method="post">
                  <button type="submit" className="footer-admin-logout">
                    Se déconnecter
                  </button>
                </form>
              </div>
            </div>
          ) : (
            <div className="footer-admin-box">
              <p className="footer-admin-title">
                <LockIcon size={13} /> Administration
              </p>
              <AdminLoginForm compact idPrefix="footer" />
            </div>
          )}
        </div>
      </div>
    </footer>
  );
}
