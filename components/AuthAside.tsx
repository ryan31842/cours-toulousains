import { PRICE_LABEL } from "@/lib/constants";
import { Check, Sparkles } from "./Icons";

export default function AuthAside() {
  return (
    <aside className="auth-aside">
      <div className="auth-aside-top">
        <p className="auth-aside-eyebrow">
          <Sparkles size={15} />
          Cours Toulousains
        </p>
        <h2>
          Le bon prof est <em>à quelques clics.</em>
        </h2>
        <p className="auth-aside-text">
          Choisissez un professeur, consultez ses créneaux et réservez celui qui vous convient. Un cours d&apos;une
          heure, {PRICE_LABEL} tout compris.
        </p>
      </div>

      <div className="auth-aside-bottom">
        <span className="auth-verify-badge" aria-hidden="true">
          <Check size={24} />
        </span>
        <p>
          <strong>Des professeurs vérifiés</strong>
          <br />
          Chaque fiche est validée par notre équipe avant d&apos;être proposée aux parents.
        </p>
      </div>
    </aside>
  );
}
