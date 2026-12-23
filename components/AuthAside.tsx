import Image from "next/image";
import { PRICE_LABEL } from "@/lib/constants";
import { TEACHERS } from "@/lib/teachers";
import { Sparkles } from "./Icons";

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
          Choisissez un professeur, cliquez sur son visage et réservez son créneau. Un cours d&apos;une heure,{" "}
          {PRICE_LABEL} tout compris.
        </p>
      </div>

      <div className="auth-aside-bottom">
        <div className="auth-faces" aria-hidden="true">
          {TEACHERS.slice(0, 4).map((teacher) => (
            <span className="auth-face" key={teacher.id}>
              <Image src={teacher.photo} alt="" fill sizes="56px" />
            </span>
          ))}
        </div>
        <p>
          <strong>Des professeurs passionnés</strong>
          <br />
          vous attendent dans les quartiers de Toulouse.
        </p>
      </div>
    </aside>
  );
}
