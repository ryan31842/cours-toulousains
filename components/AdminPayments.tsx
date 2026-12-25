import { CreditCard } from "@/components/Icons";
import type { AdminPayment, AdminPaymentsSummary } from "@/lib/bookings";
import { formatEuros } from "@/lib/constants";
import { formatDayLabelParis, formatTimeParis } from "@/lib/time";

type AdminPaymentsProps = {
  payments: AdminPayment[];
  summary: AdminPaymentsSummary;
};

const PAID_AT_FORMAT = new Intl.DateTimeFormat("fr-FR", {
  timeZone: "Europe/Paris",
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function formatPaidAt(iso: string | null): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return PAID_AT_FORMAT.format(date);
}

function parentName(payment: AdminPayment): string {
  const name = `${payment.parent_first_name ?? ""} ${payment.parent_last_name ?? ""}`.trim();
  return name || "Parent supprimé";
}

function teacherName(payment: AdminPayment): string {
  const name = `${payment.teacher_first_name ?? ""} ${payment.teacher_last_name ?? ""}`.trim();
  return name || "Professeur supprimé";
}

function providerLabel(provider: string | null): string {
  if (provider === "stripe") return "Stripe";
  if (provider === "demo") return "Démo";
  return provider || "—";
}

export default function AdminPayments({ payments, summary }: AdminPaymentsProps) {
  const paidCoursesLabel = `${summary.paidCount} cours payé${summary.paidCount > 1 ? "s" : ""} avec Stripe`;
  const monthCoursesLabel = `${summary.monthCount} cours payé${summary.monthCount > 1 ? "s" : ""}`;

  return (
    <div className="admin-payments">
      <div className="admin-stats admin-payment-stats" aria-label="Résumé des paiements">
        <div className="admin-stat">
          <span>Total encaissé</span>
          <strong>{formatEuros(summary.totalCents)}</strong>
          <small>{paidCoursesLabel}</small>
        </div>
        <div className="admin-stat">
          <span>Ce mois-ci</span>
          <strong>{formatEuros(summary.monthCents)}</strong>
          <small>{monthCoursesLabel}</small>
        </div>
        <div className="admin-stat">
          <span>Cours payés</span>
          <strong>{summary.paidCount}</strong>
          <small>depuis l&apos;ouverture du site</small>
        </div>
      </div>

      {payments.length === 0 ? (
        <div className="admin-empty">
          <span className="admin-empty-icon">
            <CreditCard size={30} />
          </span>
          <h2>Aucun paiement pour le moment.</h2>
          <p>
            Chaque cours réservé et payé par un parent apparaîtra ici : montant, date, parent et professeur. Les
            totaux comptent les paiements Stripe ; les paiements de démonstration sont marqués « Démo ».
          </p>
        </div>
      ) : (
        <section className="admin-site-group admin-payments-card">
          <div className="admin-payments-head">
            <h2>Derniers paiements</h2>
            <p className="admin-site-group-lead">
              Chaque cours réservé et payé, du plus récent au plus ancien. Les paiements de démonstration sont
              marqués « Démo » et ne sont pas comptés dans les totaux.
            </p>
          </div>

          <div className="admin-payment-table-wrap">
            <table className="admin-payment-table">
              <thead>
                <tr>
                  <th scope="col">Payé le</th>
                  <th scope="col">Parent</th>
                  <th scope="col">Professeur</th>
                  <th scope="col">Cours</th>
                  <th scope="col">Montant</th>
                  <th scope="col">Moyen</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((payment) => (
                  <tr key={payment.id}>
                    <td data-label="Payé le">{formatPaidAt(payment.paid_at)}</td>
                    <td data-label="Parent">
                      <strong>{parentName(payment)}</strong>
                      <small>{payment.parent_email ?? "—"}</small>
                    </td>
                    <td data-label="Professeur">
                      <strong>{teacherName(payment)}</strong>
                      <small>{payment.teacher_subject ?? "—"}</small>
                    </td>
                    <td data-label="Cours">
                      {formatDayLabelParis(new Date(payment.start_at).toISOString())} ·{" "}
                      {formatTimeParis(new Date(payment.start_at).toISOString())}
                    </td>
                    <td data-label="Montant">
                      <strong>{formatEuros(payment.amount_cents)}</strong>
                    </td>
                    <td data-label="Moyen">
                      <span
                        className={`admin-pay-badge${payment.payment_provider === "stripe" ? " is-stripe" : " is-demo"}`}
                      >
                        {providerLabel(payment.payment_provider)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
