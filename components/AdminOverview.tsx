import Link from "next/link";
import type { AdminBooking, AdminBookingsResult, AdminPaymentsSummary } from "@/lib/bookings";
import { formatEuros } from "@/lib/constants";
import { formatDayLabelParis, formatTimeParis } from "@/lib/time";
import type { VisitDay } from "@/lib/visits";

type AdminOverviewProps = {
  teacherCounts: { pending: number; approved: number; total: number };
  bookings: AdminBookingsResult;
  paymentsSummary: AdminPaymentsSummary;
  visits: VisitDay[];
  services: { stripe: boolean; emails: boolean; siteUrl: string };
};

function sumDays(days: VisitDay[]) {
  return days.reduce(
    (total, day) => ({ visitors: total.visitors + day.visitors, views: total.views + day.views }),
    { visitors: 0, views: 0 },
  );
}

function parentName(booking: AdminBooking): string {
  const name = `${booking.parent_first_name ?? ""} ${booking.parent_last_name ?? ""}`.trim();
  return name || "Parent supprimé";
}

function teacherName(booking: AdminBooking): string {
  const name = `${booking.teacher_first_name ?? ""} ${booking.teacher_last_name ?? ""}`.trim();
  return name || "Professeur supprimé";
}

function providerLabel(provider: string | null): string {
  if (provider === "stripe") return "Stripe";
  if (provider === "demo") return "Démo";
  return provider || "—";
}

function courseDate(iso: string): string {
  const normalized = new Date(iso).toISOString();
  return `${formatDayLabelParis(normalized)} · ${formatTimeParis(normalized)}`;
}

type BookingTone = "paid" | "pending" | "expired" | "cancelled";

function bookingStatus(booking: AdminBooking): { label: string; tone: BookingTone } {
  if (booking.status === "confirmed") {
    return { label: booking.payment_provider === "demo" ? "Payé · démo" : "Payé", tone: "paid" };
  }
  if (booking.status === "pending") {
    const expires = booking.expires_at ? new Date(booking.expires_at).getTime() : 0;
    if (expires && expires <= Date.now()) return { label: "Expiré", tone: "expired" };
    return { label: "En attente de paiement", tone: "pending" };
  }
  if (booking.status === "cancelled") return { label: "Annulé", tone: "cancelled" };
  return { label: "Expiré", tone: "expired" };
}

function hostOf(siteUrl: string): string {
  try {
    return new URL(siteUrl).hostname;
  } catch {
    return siteUrl;
  }
}

export default function AdminOverview({
  teacherCounts,
  bookings,
  paymentsSummary,
  visits,
  services,
}: AdminOverviewProps) {
  const today = visits[visits.length - 1] ?? { day: "", label: "", visitors: 0, views: 0 };
  const week = sumDays(visits.slice(-7));

  return (
    <div className="admin-overview">
      <div className="admin-stats" aria-label="Chiffres clés">
        <div className="admin-stat">
          <span>Visiteurs (7 jours)</span>
          <strong>{week.visitors}</strong>
          <small>
            {week.views} page{week.views > 1 ? "s" : ""} vue{week.views > 1 ? "s" : ""} · {today.visitors}{" "}
            aujourd&apos;hui
          </small>
        </div>
        <div className="admin-stat">
          <span>Professeurs validés</span>
          <strong>{teacherCounts.approved}</strong>
          <small>
            {teacherCounts.pending > 0
              ? `${teacherCounts.pending} en attente de validation`
              : "Aucun en attente"}
          </small>
        </div>
        <div className="admin-stat">
          <span>Cours confirmés</span>
          <strong>{bookings.counts.confirmed}</strong>
          <small>
            {bookings.counts.upcoming} à venir · {bookings.counts.pending} en attente de paiement
          </small>
        </div>
        <div className="admin-stat">
          <span>Encaissé avec Stripe</span>
          <strong>{formatEuros(paymentsSummary.totalCents)}</strong>
          <small>{formatEuros(paymentsSummary.monthCents)} ce mois-ci</small>
        </div>
      </div>

      <section className="admin-site-group admin-payments-card">
        <div className="admin-payments-head">
          <h2>Prochains cours</h2>
          <p className="admin-site-group-lead">
            Les cours payés et confirmés à venir, du plus proche au plus lointain.
          </p>
        </div>
        {bookings.upcoming.length === 0 ? (
          <p className="admin-visit-empty">Aucun cours confirmé à venir pour le moment.</p>
        ) : (
          <div className="admin-payment-table-wrap">
            <table className="admin-payment-table">
              <thead>
                <tr>
                  <th scope="col">Date du cours</th>
                  <th scope="col">Parent</th>
                  <th scope="col">Professeur</th>
                  <th scope="col">Montant</th>
                  <th scope="col">Moyen</th>
                </tr>
              </thead>
              <tbody>
                {bookings.upcoming.map((booking) => (
                  <tr key={booking.id}>
                    <td data-label="Date du cours">{courseDate(booking.start_at)}</td>
                    <td data-label="Parent">
                      <strong>{parentName(booking)}</strong>
                      <small>{booking.parent_email ?? "—"}</small>
                    </td>
                    <td data-label="Professeur">
                      <strong>{teacherName(booking)}</strong>
                      <small>{booking.teacher_subject ?? "—"}</small>
                    </td>
                    <td data-label="Montant">
                      <strong>{formatEuros(booking.amount_cents)}</strong>
                    </td>
                    <td data-label="Moyen">
                      <span
                        className={`admin-pay-badge${booking.payment_provider === "stripe" ? " is-stripe" : " is-demo"}`}
                      >
                        {providerLabel(booking.payment_provider)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="admin-site-group admin-payments-card">
        <div className="admin-payments-head">
          <h2>Dernières réservations</h2>
          <p className="admin-site-group-lead">
            Les réservations les plus récentes, quel que soit leur statut : payées, en attente de paiement, expirées
            ou annulées.
          </p>
        </div>
        {bookings.recent.length === 0 ? (
          <p className="admin-visit-empty">Aucune réservation pour le moment.</p>
        ) : (
          <div className="admin-payment-table-wrap">
            <table className="admin-payment-table">
              <thead>
                <tr>
                  <th scope="col">Cours</th>
                  <th scope="col">Parent</th>
                  <th scope="col">Professeur</th>
                  <th scope="col">Montant</th>
                  <th scope="col">Statut</th>
                </tr>
              </thead>
              <tbody>
                {bookings.recent.map((booking) => {
                  const status = bookingStatus(booking);
                  return (
                    <tr key={booking.id}>
                      <td data-label="Cours">{courseDate(booking.start_at)}</td>
                      <td data-label="Parent">
                        <strong>{parentName(booking)}</strong>
                        <small>{booking.parent_email ?? "—"}</small>
                      </td>
                      <td data-label="Professeur">
                        <strong>{teacherName(booking)}</strong>
                        <small>{booking.teacher_subject ?? "—"}</small>
                      </td>
                      <td data-label="Montant">
                        <strong>{formatEuros(booking.amount_cents)}</strong>
                      </td>
                      <td data-label="Statut">
                        <span className={`admin-booking-badge is-${status.tone}`}>{status.label}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="admin-site-group admin-payments-card">
        <div className="admin-payments-head">
          <h2>État des services</h2>
          <p className="admin-site-group-lead">
            Ce qui est activé sur le site, et ce qu&apos;il reste à configurer.
          </p>
        </div>
        <ul className="admin-service-list">
          <li className="admin-service-row">
            <strong>Paiement en ligne :</strong>
            <span className={`admin-visit-badge ${services.stripe ? "is-search" : "is-campaign"}`}>
              {services.stripe ? "Stripe activé" : "Mode démo"}
            </span>
            <small>
              {services.stripe
                ? "Les parents paient sur la page sécurisée Stripe, puis le cours est confirmé automatiquement."
                : "La clé Stripe n'est pas encore enregistrée : les parents passent par le paiement de démonstration."}
            </small>
          </li>
          <li className="admin-service-row">
            <strong>E-mails automatiques :</strong>
            <span className={`admin-visit-badge ${services.emails ? "is-search" : "is-campaign"}`}>
              {services.emails ? "Brevo activé" : "Non configurés"}
            </span>
            <small>
              {services.emails
                ? "Le parent reçoit une confirmation et l'administration une alerte à chaque paiement."
                : "Sans clé Brevo, aucun e-mail n'est envoyé. Ajoutez BREVO_API_KEY et EMAIL_FROM dans les secrets, puis redéployez."}
            </small>
          </li>
          <li className="admin-service-row">
            <strong>Adresse du site :</strong>
            <span>{hostOf(services.siteUrl)}</span>
            <small>Adresse publique utilisée dans les e-mails et les liens de partage.</small>
          </li>
          <li className="admin-service-row">
            <strong>Réservations enregistrées :</strong>
            <span>{bookings.counts.total}</span>
            <small>Total depuis l&apos;ouverture du site, tous statuts confondus.</small>
          </li>
        </ul>
        <div className="admin-overview-links">
          <Link href="/admin?onglet=professeurs">Voir les professeurs</Link>
          <Link href="/admin?onglet=paiements">Voir les paiements</Link>
          <Link href="/admin?onglet=visites">Voir les visites</Link>
        </div>
      </section>
    </div>
  );
}
