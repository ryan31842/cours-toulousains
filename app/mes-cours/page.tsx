import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, CalendarIcon, Check } from "@/components/Icons";
import TeacherImage from "@/components/TeacherImage";
import { getCurrentUser } from "@/lib/auth";
import { expireStaleBookings, getBookingsForUser, type BookingRow } from "@/lib/bookings";
import { CONTACT_EMAIL, formatEuros } from "@/lib/constants";
import { findTeacherById } from "@/lib/enseignants";
import { isStripeEnabled } from "@/lib/payments";
import { TEACHERS } from "@/lib/teachers";
import { formatDayLabelParis, formatTimeParis, getDateBlock } from "@/lib/time";

export const metadata: Metadata = {
  title: "Mes cours",
  description: "Retrouvez vos cours particuliers réservés à Toulouse.",
  robots: { index: false, follow: false },
};

function statusInfo(booking: BookingRow, isUpcoming: boolean) {
  if (booking.status === "confirmed") {
    return isUpcoming
      ? { label: "Confirmé", className: "status-confirmed" }
      : { label: "Terminé", className: "status-past" };
  }
  if (booking.status === "pending") {
    return isUpcoming
      ? { label: "Paiement en attente", className: "status-pending" }
      : { label: "Expiré", className: "status-past" };
  }
  return { label: booking.status === "expired" ? "Expiré" : "Annulé", className: "status-past" };
}

async function BookingCard({
  booking,
  isUpcoming,
  stripeEnabled,
}: {
  booking: BookingRow;
  isUpcoming: boolean;
  stripeEnabled: boolean;
}) {
  const teacher = await findTeacherById(booking.teacher_id);
  if (!teacher) return null;
  const dateBlock = getDateBlock(booking.start_at);
  const startISO = new Date(booking.start_at).toISOString();
  const status = statusInfo(booking, isUpcoming);
  const canPayDemo = booking.status === "pending" && isUpcoming && !stripeEnabled;

  return (
    <article className="booking-card">
      <div className="booking-date" aria-hidden="true">
        <strong>{dateBlock.dayNumber}</strong>
        <span>{dateBlock.monthShort}</span>
      </div>
      <span className="booking-avatar">
        <TeacherImage teacher={teacher} alt="" sizes="58px" />
      </span>
      <div className="booking-info">
        <span className="booking-teacher">
          Cours de {teacher.subject.toLowerCase()} avec {teacher.firstName} {teacher.lastName}
        </span>
        <span className="booking-when">
          <CalendarIcon size={15} />
          {formatDayLabelParis(startISO)} · {formatTimeParis(startISO)} · 1 h
        </span>
        <span className="booking-sub">{teacher.neighborhood}</span>
      </div>
      <div className="booking-side">
        <span className={`status-pill ${status.className}`}>{status.label}</span>
        <strong className="booking-price">{formatEuros(booking.amount_cents)}</strong>
        {canPayDemo ? (
          <Link href={`/paiement/${booking.id}`} className="btn btn-primary btn-sm">
            Payer 25 €
          </Link>
        ) : null}
      </div>
    </article>
  );
}

export default async function MesCoursPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const user = await getCurrentUser();
  if (!user) redirect(`/connexion?next=${encodeURIComponent("/mes-cours")}`);

  await expireStaleBookings();
  const nowISO = new Date().toISOString();
  const bookings = await getBookingsForUser(user.id);
  const upcoming = bookings.filter(
    (booking) => booking.start_at >= nowISO && (booking.status === "confirmed" || booking.status === "pending"),
  );
  const history = bookings.filter((booking) => !upcoming.includes(booking));
  const welcome = params.bienvenue === "1";
  const stripeEnabled = isStripeEnabled();

  return (
    <>
      <section className="account-hero">
        <div className="container account-container">
          <p className="eyebrow">Espace parent</p>
          <h1>
            Bonjour {user.firstName}, <em>voici vos cours.</em>
          </h1>
          <p>Vos réservations à venir et votre historique, au même endroit.</p>
        </div>
      </section>

      <div className="container account-container account-body">
        {welcome ? (
          <div className="alert-success" role="status">
            <Check size={19} />
            <span>
              Bienvenue {user.firstName} ! Votre compte parent est prêt. Choisissez un professeur pour réserver votre
              premier cours.
            </span>
          </div>
        ) : null}

        {bookings.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">
              <CalendarIcon size={30} />
            </span>
            <h2>Pas encore de cours réservé.</h2>
            <p>Parcourez les portraits de nos professeurs et choisissez le créneau qui vous convient.</p>
            <div className="empty-faces" aria-hidden="true">
              {TEACHERS.slice(0, 4).map((teacher) => (
                <span className="empty-face" key={teacher.id}>
                  <Image src={teacher.photo} alt="" fill sizes="52px" />
                </span>
              ))}
            </div>
            <Link href="/clients#professeurs" className="btn btn-primary btn-lg">
              Choisir un professeur
              <ArrowRight size={19} />
            </Link>
          </div>
        ) : (
          <>
            <section aria-labelledby="upcoming-title">
              <div className="account-section-head">
                <h2 id="upcoming-title">À venir</h2>
                <Link href="/clients#professeurs" className="account-link">
                  Réserver un autre cours <ArrowRight size={16} />
                </Link>
              </div>
              {upcoming.length === 0 ? (
                <div className="empty-inline">
                  <p>Aucun cours à venir pour le moment.</p>
                  <Link href="/clients#professeurs" className="btn btn-ghost btn-sm">
                    Voir les professeurs
                  </Link>
                </div>
              ) : (
                <div className="bookings-list">
                  {upcoming.map((booking) => (
                    <BookingCard key={booking.id} booking={booking} isUpcoming stripeEnabled={stripeEnabled} />
                  ))}
                </div>
              )}
            </section>

            {history.length > 0 ? (
              <section className="history-section" aria-labelledby="history-title">
                <div className="account-section-head">
                  <h2 id="history-title">Historique</h2>
                </div>
                <div className="bookings-list">
                  {history.map((booking) => (
                    <BookingCard key={booking.id} booking={booking} isUpcoming={false} stripeEnabled={stripeEnabled} />
                  ))}
                </div>
              </section>
            ) : null}
          </>
        )}

        <p className="account-help">
          Besoin de modifier ou d&apos;annuler un cours ? Écrivez-nous à{" "}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> au moins 24 h avant le cours.
        </p>
      </div>
    </>
  );
}
