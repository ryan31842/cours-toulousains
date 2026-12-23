import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import PaymentForm from "@/components/PaymentForm";
import TeacherImage from "@/components/TeacherImage";
import {
  CalendarIcon,
  ChevronRight,
  ClockIcon,
  Laptop,
  LockIcon,
} from "@/components/Icons";
import { getCurrentUser } from "@/lib/auth";
import { expireStaleBookings, getBookingById } from "@/lib/bookings";
import { COURSE_DURATION_MINUTES, PRICE_LABEL, formatEuros } from "@/lib/constants";
import { findTeacherById } from "@/lib/enseignants";
import { isStripeEnabled } from "@/lib/payments";
import { formatDayLabelParis, formatTimeParis } from "@/lib/time";

export const metadata: Metadata = {
  title: "Paiement de la réservation",
  robots: { index: false, follow: false },
};

type NoticeProps = {
  title: string;
  text: string;
  href: string;
  cta: string;
};

function Notice({ title, text, href, cta }: NoticeProps) {
  return (
    <div className="container page-shell">
      <div className="simple-card">
        <span className="simple-icon">
          <ClockIcon size={28} />
        </span>
        <p className="eyebrow">Réservation</p>
        <h1>{title}</h1>
        <p>{text}</p>
        <Link href={href} className="btn btn-primary btn-lg">
          {cta}
        </Link>
      </div>
    </div>
  );
}

export default async function PaymentPage({ params }: { params: Promise<{ bookingId: string }> }) {
  const { bookingId } = await params;
  const user = await getCurrentUser();
  if (!user) redirect(`/connexion?next=${encodeURIComponent(`/paiement/${bookingId}`)}`);

  await expireStaleBookings();
  const booking = await getBookingById(bookingId);
  if (!booking || booking.user_id !== user.id) notFound();
  if (booking.status === "confirmed") redirect(`/reservation/confirmation?booking=${booking.id}`);

  const teacher = await findTeacherById(booking.teacher_id);
  if (!teacher) notFound();

  if (booking.status !== "pending") {
    return (
      <Notice
        title="Cette réservation a expiré."
        text="Le créneau n'est plus réservé. Choisissez un nouveau créneau pour votre cours."
        href={`/professeurs/${teacher.slug}#creneaux`}
        cta={`Voir les créneaux de ${teacher.firstName}`}
      />
    );
  }

  if (isStripeEnabled()) {
    return (
      <Notice
        title="Le paiement en ligne a été mis à jour."
        text="Le paiement Stripe est maintenant activé. Relancez la réservation pour régler votre cours."
        href={`/professeurs/${teacher.slug}#creneaux`}
        cta={`Voir les créneaux de ${teacher.firstName}`}
      />
    );
  }

  const startISO = new Date(booking.start_at).toISOString();
  const endISO = new Date(new Date(booking.start_at).getTime() + COURSE_DURATION_MINUTES * 60 * 1000).toISOString();
  const amountLabel = formatEuros(booking.amount_cents);
  const fullName = `${teacher.firstName} ${teacher.lastName}`;

  return (
    <div className="container page-shell checkout-container">
      <nav className="breadcrumb" aria-label="Fil d'Ariane">
        <Link href={`/professeurs/${teacher.slug}`}>{fullName}</Link>
        <ChevronRight size={14} />
        <span>Paiement</span>
      </nav>

      <div className="checkout-head">
        <p className="eyebrow">Dernière étape</p>
        <h1>
          Finalisez votre <em>réservation.</em>
        </h1>
        <p>Votre créneau est bloqué le temps du paiement. Il sera confirmé dès que celui-ci est validé.</p>
      </div>

      <div className="checkout-grid">
        <aside className="order-card" aria-label="Récapitulatif du cours">
          <p className="order-label">Votre cours</p>
          <div className="order-teacher">
            <span className="order-avatar">
              <TeacherImage teacher={teacher} alt="" sizes="72px" />
            </span>
            <span>
              <strong>{fullName}</strong>
              <small>{teacher.subject}</small>
            </span>
          </div>

          <div className="order-details">
            <div>
              <span className="order-detail-icon">
                <CalendarIcon size={18} />
              </span>
              <span>
                <small>Date</small>
                {formatDayLabelParis(startISO)}
              </span>
            </div>
            <div>
              <span className="order-detail-icon">
                <ClockIcon size={18} />
              </span>
              <span>
                <small>Horaire</small>
                {formatTimeParis(startISO)} – {formatTimeParis(endISO)} · {COURSE_DURATION_MINUTES} min
              </span>
            </div>
            <div>
              <span className="order-detail-icon">
                <Laptop size={18} />
              </span>
              <span>
                <small>Format</small>
                {teacher.modes.join(" ou ")}
              </span>
            </div>
          </div>

          <div className="order-total">
            <span>Total à régler</span>
            <strong>{amountLabel}</strong>
          </div>
          <p className="order-note">
            Cours particulier d&apos;une heure. Annulation gratuite jusqu&apos;à 24 h avant le cours.
          </p>
        </aside>

        <section className="pay-card" aria-label="Paiement">
          <div className="pay-card-head">
            <span className="pay-card-icon">
              <LockIcon size={21} />
            </span>
            <div>
              <h2>Paiement</h2>
              <p>
                Montant à régler : <strong>{amountLabel}</strong>
              </p>
            </div>
          </div>
          <PaymentForm bookingId={booking.id} amountLabel={amountLabel} defaultCardName={`${user.firstName} ${user.lastName}`} />
        </section>
      </div>
    </div>
  );
}
