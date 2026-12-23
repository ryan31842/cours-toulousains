import crypto from "node:crypto";
import { PRICE_CENTS } from "./constants";
import { dbAll, dbGet, dbRun, isConstraintError } from "./db";
import { notifyTeacherOnBooking } from "./enseignants";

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
  }
  return confirmed ?? null;
}
