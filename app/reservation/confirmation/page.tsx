import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Check, ClockIcon } from "@/components/Icons";
import TeacherImage from "@/components/TeacherImage";
import { getCurrentUser } from "@/lib/auth";
import { expireStaleBookings, getBookingById, type BookingRow } from "@/lib/bookings";
import { CONTACT_EMAIL, COURSE_DURATION_MINUTES, formatEuros } from "@/lib/constants";
import { findTeacherById } from "@/lib/enseignants";
import { confirmStripeSession } from "@/lib/payments";
import { formatLongSlot, formatTimeParis } from "@/lib/time";

export const metadata: Metadata = {
  title: "Réservation confirmée",
  robots: { index: false, follow: false },
};

export default async function ConfirmationPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const sessionId = typeof params.session_id === "string" ? params.session_id : null;
  const bookingId = typeof params.booking === "string" ? params.booking : null;

  const user = await getCurrentUser();
  if (!user) {
    if (sessionId) {
      redirect(`/connexion?next=${encodeURIComponent(`/reservation/confirmation?session_id=${sessionId}`)}`);
    }
    if (bookingId) {
      redirect(`/connexion?next=${encodeURIComponent(`/reservation/confirmation?booking=${bookingId}`)}`);
    }
    redirect("/mes-cours");
  }

  let booking: BookingRow | null = null;
  let pendingPayment = false;

  if (sessionId) {
    try {
      const result = await confirmStripeSession(sessionId, user.id);
      booking = result.booking;
      pendingPayment = result.pending;
    } catch (error) {
      console.error("Stripe confirmation error:", error);
      booking = null;
    }
  } else if (bookingId) {
    await expireStaleBookings();
    const row = await getBookingById(bookingId);
    if (row && row.user_id === user.id) {
      if (row.status === "pending") redirect(`/paiement/${row.id}`);
      if (row.status === "confirmed") booking = row;
    }
  }

  if (!booking) {
    return (
      <div className="container confirm-wrap">
        <div className="confirm-icon confirm-icon-muted">
          <ClockIcon size={36} />
        </div>
        <p className="eyebrow confirm-eyebrow">{pendingPayment ? "Paiement en cours" : "Réservation introuvable"}</p>
        <h1>{pendingPayment ? "Paiement en cours de validation." : "Réservation introuvable."}</h1>
        <p className="confirm-lead">
          {pendingPayment
            ? "Nous attendons la confirmation de votre paiement. Rechargez cette page dans quelques instants, ou retrouvez votre réservation dans « Mes cours »."
            : "Cette réservation n'existe pas ou n'est plus valide. Choisissez un professeur pour réserver un nouveau cours."}
        </p>
        <div className="confirm-actions">
          <Link href="/mes-cours" className="btn btn-primary btn-lg">
            Voir mes cours
            <ArrowRight size={19} />
          </Link>
          <Link href="/clients#professeurs" className="btn btn-ghost btn-lg">
            Choisir un professeur
          </Link>
        </div>
      </div>
    );
  }

  const teacher = await findTeacherById(booking.teacher_id);
  if (!teacher) {
    return (
      <div className="container confirm-wrap">
        <div className="simple-card">
          <h1>Réservation introuvable.</h1>
          <p>Le professeur de cette réservation n&apos;est plus disponible.</p>
          <Link href="/clients#professeurs" className="btn btn-primary btn-lg">
            Choisir un professeur
          </Link>
        </div>
      </div>
    );
  }

  const startISO = new Date(booking.start_at).toISOString();
  const endISO = new Date(new Date(booking.start_at).getTime() + COURSE_DURATION_MINUTES * 60 * 1000).toISOString();
  const fullName = `${teacher.firstName} ${teacher.lastName}`;

  return (
    <div className="container confirm-wrap">
      <div className="confirm-icon">
        <Check size={38} />
      </div>
      <p className="eyebrow confirm-eyebrow">Réservation confirmée</p>
      <h1>
        C&apos;est réservé, <em>{user.firstName} !</em>
      </h1>
      <p className="confirm-lead">
        Votre cours avec {fullName} est confirmé. Retrouvez tous les détails dans votre espace parent.
      </p>

      <div className="ticket">
        <span className="ticket-avatar">
          <TeacherImage teacher={teacher} alt="" sizes="84px" />
        </span>
        <div className="ticket-info">
          <span className="ticket-subject">{teacher.subject}</span>
          <strong>{fullName}</strong>
          <span>
            {formatLongSlot(startISO)} – {formatTimeParis(endISO)}
          </span>
          <span>
            {COURSE_DURATION_MINUTES} min · {teacher.neighborhood}
          </span>
        </div>
        <div className="ticket-side">
          <span className="status-pill status-confirmed">
            <Check size={13} /> Payé
          </span>
          <strong>{formatEuros(booking.amount_cents)}</strong>
        </div>
      </div>

      <div className="confirm-actions">
        <Link href="/mes-cours" className="btn btn-primary btn-lg">
          Voir mes cours
          <ArrowRight size={19} />
        </Link>
        <Link href="/clients#professeurs" className="btn btn-ghost btn-lg">
          Réserver un autre cours
        </Link>
      </div>

      <p className="confirm-help">
        Un empêchement ? Écrivez-nous à <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> au moins 24 h avant le
        cours.
      </p>
    </div>
  );
}
