import type { Metadata } from "next";
import { headers } from "next/headers";
import Image from "next/image";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import SubjectTicker from "@/components/SubjectTicker";
import TeacherCard from "@/components/TeacherCard";
import { ArrowRight, CalendarIcon, Check, CreditCard, Sparkles } from "@/components/Icons";
import { PRICE_LABEL } from "@/lib/constants";
import { listAllTeachers } from "@/lib/enseignants";
import { SITE_NAME, socialMetadata, teacherListJsonLd } from "@/lib/seo";
import { getRequestOrigin } from "@/lib/site";

const CLIENTS_TITLE = "Cours particuliers à Toulouse, 25 € l'heure";
const CLIENTS_DESCRIPTION =
  "Cours Toulousains : choisissez votre professeur particulier à Toulouse, consultez son emploi du temps et réservez un cours d'une heure pour 25 €. À domicile ou en visio.";

export const metadata: Metadata = {
  title: CLIENTS_TITLE,
  description: CLIENTS_DESCRIPTION,
  alternates: { canonical: "/clients" },
  ...socialMetadata({
    title: `${CLIENTS_TITLE} · ${SITE_NAME}`,
    description: CLIENTS_DESCRIPTION,
    path: "/clients",
  }),
};

const STEPS = [
  {
    number: "01",
    title: "Choisissez un visage",
    text: "Parcourez les portraits de nos professeurs toulousains. Leur matière, leurs niveaux et leurs quartiers sont indiqués pour vous aider à choisir.",
    icon: <Sparkles size={22} />,
  },
  {
    number: "02",
    title: "Cliquez sur son profil",
    text: "L'emploi du temps du professeur s'affiche sur les 14 prochains jours. Les créneaux libres sont en violet, ceux déjà pris sont grisés.",
    icon: <CalendarIcon size={22} />,
  },
  {
    number: "03",
    title: "Réservez et payez 25 €",
    text: "Créez votre compte parent, sélectionnez l'heure qui vous convient et réglez en ligne. Votre cours est immédiatement confirmé.",
    icon: <CreditCard size={22} />,
  },
];

export default async function ClientHomePage() {
  const origin = getRequestOrigin(await headers());
  const teachers = await listAllTeachers();

  return (
    <div className="home">
      <JsonLd data={teacherListJsonLd(origin, teachers)} />
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">
              <span className="eyebrow-dot" />
              Cours Toulousains · Cours particuliers à Toulouse
            </p>
            <h1>
              Le bon prof, <em>tout près</em> de chez vous.
            </h1>
            <p className="hero-lead">
              Choisissez votre professeur, découvrez ses créneaux et réservez un cours d&apos;une heure. Simple, local,{" "}
              {PRICE_LABEL} tout compris.
            </p>
            <div className="hero-actions">
              <Link href="#professeurs" className="btn btn-primary btn-lg">
                Trouver mon prof
                <ArrowRight size={19} />
              </Link>
              <Link href="#fonctionnement" className="btn btn-ghost btn-lg">
                Comment ça marche
              </Link>
            </div>
            <ul className="hero-points">
              <li>
                <Check size={16} /> Profs sélectionnés avec soin
              </li>
              <li>
                <Check size={16} /> À domicile ou en visio
              </li>
              <li>
                <Check size={16} /> {PRICE_LABEL} l&apos;heure, sans frais cachés
              </li>
            </ul>
          </div>

          <div className="hero-visual" aria-hidden="true">
            <div className="hero-blob" />
            <div className="hero-photo hero-photo-a">
              <Image
                src="/profs/camille.jpg"
                alt=""
                fill
                priority
                sizes="(max-width: 560px) 190px, 260px"
              />
            </div>
            <div className="hero-photo hero-photo-b">
              <Image
                src="/profs/thomas.jpg"
                alt=""
                fill
                priority
                sizes="(max-width: 560px) 170px, 230px"
              />
            </div>
            <div className="hero-photo hero-photo-c">
              <Image src="/profs/ines.jpg" alt="" fill priority sizes="(max-width: 560px) 175px, 240px" />
            </div>
            <div className="hero-sticker">
              <Sparkles size={16} />
              <strong>{PRICE_LABEL}</strong>
              <span>l&apos;heure</span>
            </div>
            <div className="hero-badge">
              <span className="hero-badge-icon">
                <CalendarIcon size={20} />
              </span>
              <span>
                <strong>Créneau confirmé</strong>
                <small>Maths · jeudi, 17h00</small>
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="hero-ticker">
        <SubjectTicker />
      </div>

      <section className="section teachers-section" id="professeurs">
        <div className="container">
          <div className="section-head">
            <div>
              <p className="eyebrow">Nos professeurs</p>
              <h2>
                Choisissez votre <em>prof.</em>
              </h2>
            </div>
            <p className="section-lead">
              Cliquez sur un portrait pour découvrir l&apos;emploi du temps du professeur et réserver le créneau qui
              vous arrange.
            </p>
          </div>

          <div className="teacher-grid">
            {teachers.map((teacher) => (
              <TeacherCard key={teacher.id} teacher={teacher} />
            ))}
          </div>
        </div>
      </section>

      <section className="section how-section" id="fonctionnement">
        <div className="container">
          <div className="how-head">
            <div>
              <p className="eyebrow eyebrow-light">Comment ça marche</p>
              <h2>
                Un cours réservé en <em>trois clics.</em>
              </h2>
            </div>
            <p className="how-lead">
              Pas de devis, pas d&apos;appel à passer, pas d&apos;abonnement. Vous voyez les visages, les créneaux et le
              prix. Vous choisissez.
            </p>
          </div>

          <ol className="how-grid">
            {STEPS.map((step) => (
              <li className="how-step" key={step.number}>
                <div className="how-step-top">
                  <span className="how-number">{step.number}</span>
                  <span className="how-icon">{step.icon}</span>
                </div>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>

          <div className="how-cta">
            <Link href="#professeurs" className="btn btn-light btn-lg">
              Choisir mon professeur
              <ArrowRight size={19} />
            </Link>
            <span>Compte parent gratuit · Paiement unique de {PRICE_LABEL}</span>
          </div>
        </div>
      </section>

      <section className="section price-section" id="tarif">
        <div className="container">
          <div className="price-band">
            <div className="price-figure">
              <div className="price-amount">{PRICE_LABEL}</div>
              <div className="price-unit">l&apos;heure, tout compris</div>
              <span className="price-spark" aria-hidden="true">
                <Sparkles size={26} />
              </span>
            </div>
            <div className="price-copy">
              <p className="eyebrow">Un tarif clair</p>
              <h2>
                Un prix simple, <em>pas de surprise.</em>
              </h2>
              <p className="price-text">
                Un cours particulier d&apos;une heure avec un professeur sélectionné, c&apos;est {PRICE_LABEL}. Ni plus,
                ni moins. Vous payez uniquement le cours réservé.
              </p>
              <ul className="price-list">
                <li>
                  <Check size={17} /> Cours d&apos;une heure, en tête-à-tête
                </li>
                <li>
                  <Check size={17} /> À domicile ou en visio selon le prof
                </li>
                <li>
                  <Check size={17} /> Aucun abonnement, aucun frais de dossier
                </li>
                <li>
                  <Check size={17} /> Paiement en ligne unique et sécurisé
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="final-section">
        <div className="container">
          <div className="final-card">
            <div className="final-copy">
              <p className="eyebrow">Prêt à commencer ?</p>
              <h2>
                Le prochain bon prof est peut-être <em>à trois rues.</em>
              </h2>
              <p>Choisissez le visage qui vous inspire et réservez son prochain créneau libre.</p>
            </div>
            <div className="final-actions">
              <Link href="#professeurs" className="btn btn-primary btn-lg">
                Voir les professeurs
                <ArrowRight size={19} />
              </Link>
              <Link href="/inscription" className="btn btn-ghost btn-lg">
                Créer mon compte
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
