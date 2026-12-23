import crypto from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { confirmBooking, expireStaleBookings, getBookingById } from "@/lib/bookings";
import { isStripeEnabled } from "@/lib/payments";

/**
 * Paiement de démonstration, utilisé uniquement quand Stripe n'est pas configuré.
 * Aucune donnée bancaire n'est reçue ni stockée.
 */
export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (isStripeEnabled()) {
    return NextResponse.json(
      { error: "Le paiement Stripe est activé. Relancez la réservation pour payer en ligne." },
      { status: 403 },
    );
  }

  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Connectez-vous pour payer votre cours." }, { status: 401 });
  }

  const { id } = await context.params;
  await expireStaleBookings();
  const booking = await getBookingById(id);
  if (!booking || booking.user_id !== user.id) {
    return NextResponse.json({ error: "Réservation introuvable." }, { status: 404 });
  }
  if (booking.status === "confirmed") {
    return NextResponse.json({ ok: true });
  }
  if (booking.status !== "pending") {
    return NextResponse.json(
      { error: "Ce paiement a expiré. Choisissez un nouveau créneau." },
      { status: 409 },
    );
  }

  const confirmed = await confirmBooking(id, "demo", `demo_${crypto.randomBytes(8).toString("hex")}`);
  if (!confirmed) {
    return NextResponse.json(
      { error: "Ce créneau n'est plus disponible. Choisissez-en un autre." },
      { status: 409 },
    );
  }

  return NextResponse.json({ ok: true });
}
