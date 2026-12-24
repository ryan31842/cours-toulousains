import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import TeacherSchedule from "@/components/TeacherSchedule";
import TeacherImage from "@/components/TeacherImage";
import {
  CalendarIcon,
  Check,
  ChevronRight,
  ClockIcon,
  GraduationCap,
  Laptop,
  MapPin,
} from "@/components/Icons";
import { getCurrentUser } from "@/lib/auth";
import { getTakenSlotIds } from "@/lib/bookings";
import { PRICE_LABEL } from "@/lib/constants";
import { generateSlots, type SlotView } from "@/lib/slots";
import { findTeacherBySlug } from "@/lib/enseignants";
import { SITE_NAME, socialMetadata, teacherJsonLd } from "@/lib/seo";
import { getRequestOrigin } from "@/lib/site";

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const teacher = await findTeacherBySlug(slug);
  if (!teacher) return { title: "Professeur introuvable", robots: { index: false, follow: true } };
  const title = `${teacher.firstName} ${teacher.lastName} — ${teacher.subject} à Toulouse`;
  const description = `${teacher.tagline} Réservez un cours d'une heure avec ${teacher.firstName} ${teacher.lastName} pour ${PRICE_LABEL}.`;
  const path = `/professeurs/${teacher.slug}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    ...socialMetadata({
      title: `${title} · ${SITE_NAME}`,
      description,
      path,
      image: teacher.photo || undefined,
      type: "profile",
    }),
  };
}

export default async function TeacherPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const sp = await searchParams;
  const teacher = await findTeacherBySlug(slug);
  if (!teacher) notFound();

  const origin = getRequestOrigin(await headers());
  // Les créneaux en attente expirés sont déjà exclus par getTakenSlotIds : un seul aller-retour base.
  const [user, takenIds] = await Promise.all([getCurrentUser(), getTakenSlotIds()]);
  const slots: SlotView[] = generateSlots(teacher).map((slot) => ({
    ...slot,
    available: !takenIds.has(slot.id),
  }));

  const initialSlotId = typeof sp.creneau === "string" ? sp.creneau : null;
  const paymentCancelled = sp.paiement === "annule";
  const fullName = `${teacher.firstName} ${teacher.lastName}`;

  return (
    <div className="container page-shell">
      <JsonLd data={teacherJsonLd(origin, teacher, `/professeurs/${teacher.slug}`)} />
      <nav className="breadcrumb" aria-label="Fil d'Ariane">
        <Link href="/clients">Accueil</Link>
        <ChevronRight size={14} />
        <Link href="/clients#professeurs">Professeurs</Link>
        <ChevronRight size={14} />
        <span>{fullName}</span>
      </nav>

      <section className={`profile-card accent-${teacher.accent}`}>
        <div className="profile-photo">
          <TeacherImage
            teacher={teacher}
            alt={`Portrait de ${fullName}, professeur de ${teacher.subject.toLowerCase()} à Toulouse`}
            sizes="(max-width: 760px) 92vw, 380px"
            priority
          />
          <div className="profile-price">
            <strong>{PRICE_LABEL}</strong>
            <span>l&apos;heure, tout compris</span>
          </div>
        </div>

        <div className="profile-info">
          <span className="pill pill-terra">{teacher.subject}</span>
          <h1>
            {teacher.firstName} <em>{teacher.lastName}</em>
          </h1>
          <p className="profile-tagline">{teacher.tagline}</p>
          <p className="profile-bio">{teacher.bio}</p>

          <div className="profile-facts">
            <div className="profile-fact">
              <span className="fact-icon">
                <MapPin size={18} />
              </span>
              <span>
                <small>Quartiers</small>
                {teacher.districts.join(", ")}
              </span>
            </div>
            <div className="profile-fact">
              <span className="fact-icon">
                <GraduationCap size={18} />
              </span>
              <span>
                <small>Niveaux</small>
                {teacher.levels.join(" · ")}
              </span>
            </div>
            <div className="profile-fact">
              <span className="fact-icon">
                <ClockIcon size={18} />
              </span>
              <span>
                <small>Expérience</small>
                {teacher.experienceYears} ans d&apos;enseignement
              </span>
            </div>
            <div className="profile-fact">
              <span className="fact-icon">
                <Laptop size={18} />
              </span>
              <span>
                <small>Formats</small>
                {teacher.modes.join(" · ")}
              </span>
            </div>
          </div>

          <div className="profile-highlights">
            {teacher.highlights.map((highlight) => (
              <span key={highlight}>
                <Check size={14} />
                {highlight}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="schedule-section" id="creneaux">
        <div className="section-head section-head-sm">
          <div>
            <p className="eyebrow">Emploi du temps</p>
            <h2>
              Les créneaux de <em>{teacher.firstName}</em>
            </h2>
          </div>
          <p className="section-lead">
            Choisissez l&apos;heure qui vous convient parmi les 14 prochains jours. Chaque cours dure 1 heure et coûte{" "}
            {PRICE_LABEL}.
          </p>
        </div>

        {paymentCancelled ? (
          <p className="notice notice-info">
            <CalendarIcon size={18} />
            Paiement annulé. Vous pouvez choisir un autre créneau ci-dessous.
          </p>
        ) : null}

        <TeacherSchedule
          teacher={{
            slug: teacher.slug,
            firstName: teacher.firstName,
            lastName: teacher.lastName,
            subject: teacher.subject,
            photo: teacher.photo,
          }}
          slots={slots}
          isLoggedIn={Boolean(user)}
          initialSlotId={initialSlotId}
        />
      </section>
    </div>
  );
}
