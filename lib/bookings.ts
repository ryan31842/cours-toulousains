import crypto from "node:crypto";
import { PRICE_CENTS } from "./constants";
import { dbAll, dbGet, dbRun, isConstraintError } from "./db";
import { sendBookingPaidEmails } from "./emails";
import { notifyTeacherOnBooking } from "./enseignants";
import { PARIS_TZ, getParisOffsetMs } from "./time";

export type BookingStatus = "pending" | "confirmed" | "cancelled" | "expired";

export type BookingRow = {
  id: string;
  user_id: number;
  teacher_id: string;
  slot_id: string;
  start_at: string;
  status: BookingStatus;
  amount_cents: number;
  currency: string;
  created_at: string;
  expires_at: string | null;
  paid_at: string | null;
  payment_provider: string | null;
  payment_ref: string | null;
};

/** Durée pendant laquelle un créneau est bloqué en attendant le paiement. */
export const PENDING_HOLD_MS = 40 * 60 * 1000;

export async function expireStaleBookings(nowISO: string = new Date().toISOString()): Promise<void> {
  await dbRun(
    "UPDATE bookings SET status = 'expired' WHERE status = 'pending' AND expires_at IS NOT NULL AND expires_at <= ?",
    [nowISO],
  );
}

/** Identifiants des créneaux actuellement pris (payés ou en attente de paiement). */
export async function getTakenSlotIds(nowISO: string = new Date().toISOString()): Promise<Set<string>> {
  const rows = await dbAll<{ slot_id: string }>(
    "SELECT slot_id FROM bookings WHERE status = 'confirmed' OR (status = 'pending' AND expires_at > ?)",
    [nowISO],
  );
  return new Set(rows.map((row) => row.slot_id));
}

export async function getBookingById(id: string): Promise<BookingRow | undefined> {
  return dbGet<BookingRow>("SELECT * FROM bookings WHERE id = ?", [id]);
}

export async function getBookingsForUser(userId: number): Promise<BookingRow[]> {
  return dbAll<BookingRow>("SELECT * FROM bookings WHERE user_id = ? ORDER BY start_at ASC", [userId]);
}

export async function createPendingBooking(input: {
  userId: number;
  teacherId: string;
  slotId: string;
  startISO: string;
}): Promise<BookingRow | null> {
  const now = new Date();
  const nowISO = now.toISOString();
  await expireStaleBookings(nowISO);

  try {
    const id = crypto.randomUUID();
    const expiresAt = new Date(now.getTime() + PENDING_HOLD_MS).toISOString();
    await dbRun(
      `INSERT INTO bookings (id, user_id, teacher_id, slot_id, start_at, status, amount_cents, currency, created_at, expires_at)
       VALUES (?, ?, ?, ?, ?, 'pending', ?, 'eur', ?, ?)`,
      [id, input.userId, input.teacherId, input.slotId, input.startISO, PRICE_CENTS, nowISO, expiresAt],
    );
    return (await getBookingById(id)) ?? null;
  } catch (error) {
    if (isConstraintError(error)) return null;
    throw error;
  }
}

/** Passe une réservation en attente au statut confirmé, après paiement vérifié. */
export async function confirmBooking(id: string, provider: string, paymentRef: string): Promise<BookingRow | null> {
  const existing = await getBookingById(id);
  if (!existing) return null;
  if (existing.status === "confirmed") return existing;

  const nowISO = new Date().toISOString();
  try {
    const result = await dbRun(
      `UPDATE bookings
       SET status = 'confirmed', paid_at = ?, expires_at = NULL, payment_provider = ?, payment_ref = ?
       WHERE id = ? AND status = 'pending' AND expires_at IS NOT NULL AND expires_at > ?`,
      [nowISO, provider, paymentRef, id, nowISO],
    );
    if (result.rowsAffected === 0) return null;
  } catch (error) {
    if (isConstraintError(error)) return null;
    throw error;
  }
  const confirmed = await getBookingById(id);
  if (confirmed) {
    try {
      await notifyTeacherOnBooking(confirmed);
    } catch (error) {
      console.error("Notification prof error:", error);
    }
    try {
      await sendBookingPaidEmails(confirmed);
    } catch (error) {
      console.error("Envoi des e-mails de paiement impossible :", error);
    }
  }
  return confirmed ?? null;
}

export type AdminPayment = {
  id: string;
  paid_at: string | null;
  start_at: string;
  amount_cents: number;
  payment_provider: string | null;
  payment_ref: string | null;
  parent_first_name: string | null;
  parent_last_name: string | null;
  parent_email: string | null;
  teacher_first_name: string | null;
  teacher_last_name: string | null;
  teacher_subject: string | null;
};

export type AdminPaymentsSummary = {
  paidCount: number;
  totalCents: number;
  monthCount: number;
  monthCents: number;
};

/** Début du mois en cours à Paris, en ISO UTC. */
function parisMonthStartISO(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: PARIS_TZ,
    year: "numeric",
    month: "2-digit",
  }).formatToParts(now);
  const year = Number(parts.find((part) => part.type === "year")?.value ?? "1970");
  const month = Number(parts.find((part) => part.type === "month")?.value ?? "1");
  const firstOfMonthUTC = Date.UTC(year, month - 1, 1, 0, 0, 0);
  const offsetMs = getParisOffsetMs(new Date(firstOfMonthUTC));
  return new Date(firstOfMonthUTC - offsetMs).toISOString();
}

type PaymentTotalsRow = { paid_count: number | bigint; total_cents: number | bigint | null };

/** Paiements confirmés et totaux encaissés (hors paiements de démonstration), pour l'administration. */
export async function getAdminPayments(): Promise<{ payments: AdminPayment[]; summary: AdminPaymentsSummary }> {
  const monthStart = parisMonthStartISO();
  const [payments, totals, monthTotals] = await Promise.all([
    dbAll<AdminPayment>(
      `SELECT b.id, b.paid_at, b.start_at, b.amount_cents, b.payment_provider, b.payment_ref,
              u.first_name AS parent_first_name, u.last_name AS parent_last_name, u.email AS parent_email,
              t.first_name AS teacher_first_name, t.last_name AS teacher_last_name, t.subject AS teacher_subject
       FROM bookings b
       LEFT JOIN users u ON u.id = b.user_id
       LEFT JOIN teacher_accounts t ON ('prof-' || t.id) = b.teacher_id
       WHERE b.status = 'confirmed'
       ORDER BY COALESCE(b.paid_at, b.created_at) DESC
       LIMIT 200`,
    ),
    dbGet<PaymentTotalsRow>(
      "SELECT COUNT(*) AS paid_count, COALESCE(SUM(amount_cents), 0) AS total_cents FROM bookings WHERE status = 'confirmed' AND payment_provider = 'stripe'",
    ),
    dbGet<PaymentTotalsRow>(
      "SELECT COUNT(*) AS paid_count, COALESCE(SUM(amount_cents), 0) AS total_cents FROM bookings WHERE status = 'confirmed' AND payment_provider = 'stripe' AND paid_at >= ?",
      [monthStart],
    ),
  ]);
  return {
    payments,
    summary: {
      paidCount: Number(totals?.paid_count ?? 0),
      totalCents: Number(totals?.total_cents ?? 0),
      monthCount: Number(monthTotals?.paid_count ?? 0),
      monthCents: Number(monthTotals?.total_cents ?? 0),
    },
  };
}

export type AdminBooking = {
  id: string;
  status: string;
  start_at: string;
  created_at: string;
  expires_at: string | null;
  paid_at: string | null;
  amount_cents: number;
  payment_provider: string | null;
  parent_first_name: string | null;
  parent_last_name: string | null;
  parent_email: string | null;
  teacher_first_name: string | null;
  teacher_last_name: string | null;
  teacher_subject: string | null;
};

export type AdminBookingsResult = {
  upcoming: AdminBooking[];
  recent: AdminBooking[];
  counts: { confirmed: number; upcoming: number; pending: number; total: number };
};

type CountRow = { n: number | bigint | null };

const BOOKING_SELECT = `SELECT b.id, b.status, b.start_at, b.created_at, b.expires_at, b.paid_at, b.amount_cents, b.payment_provider,
       u.first_name AS parent_first_name, u.last_name AS parent_last_name, u.email AS parent_email,
       t.first_name AS teacher_first_name, t.last_name AS teacher_last_name, t.subject AS teacher_subject
  FROM bookings b
  LEFT JOIN users u ON u.id = b.user_id
  LEFT JOIN teacher_accounts t ON ('prof-' || t.id) = b.teacher_id`;

/** Prochains cours, dernières réservations et compteurs, pour l'aperçu de l'administration. */
export async function getAdminBookings(): Promise<AdminBookingsResult> {
  const nowISO = new Date().toISOString();
  const [upcoming, recent, confirmed, upcomingCount, pending, total] = await Promise.all([
    dbAll<AdminBooking>(
      `${BOOKING_SELECT} WHERE b.status = 'confirmed' AND b.start_at >= ? ORDER BY b.start_at ASC LIMIT 10`,
      [nowISO],
    ),
    dbAll<AdminBooking>(`${BOOKING_SELECT} ORDER BY b.created_at DESC LIMIT 15`),
    dbGet<CountRow>("SELECT COUNT(*) AS n FROM bookings WHERE status = 'confirmed'"),
    dbGet<CountRow>("SELECT COUNT(*) AS n FROM bookings WHERE status = 'confirmed' AND start_at >= ?", [nowISO]),
    dbGet<CountRow>(
      "SELECT COUNT(*) AS n FROM bookings WHERE status = 'pending' AND expires_at IS NOT NULL AND expires_at > ?",
      [nowISO],
    ),
    dbGet<CountRow>("SELECT COUNT(*) AS n FROM bookings"),
  ]);
  return {
    upcoming,
    recent,
    counts: {
      confirmed: Number(confirmed?.n ?? 0),
      upcoming: Number(upcomingCount?.n ?? 0),
      pending: Number(pending?.n ?? 0),
      total: Number(total?.n ?? 0),
    },
  };
}
