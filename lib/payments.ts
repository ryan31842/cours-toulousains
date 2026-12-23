import Stripe from "stripe";
import { getBookingById, confirmBooking, type BookingRow } from "./bookings";
import { PRICE_CENTS } from "./constants";

let stripeClient: Stripe | null = null;

export function isStripeEnabled(): boolean {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  return Boolean(key && key.startsWith("sk_"));
}

export function getStripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key) throw new Error("STRIPE_SECRET_KEY manquante");
  if (!stripeClient) stripeClient = new Stripe(key);
  return stripeClient;
}

export async function createStripeCheckout(input: {
  bookingId: string;
  userId: number;
  email: string;
  productName: string;
  teacherSlug: string;
  origin: string;
}): Promise<string> {
  const stripe = getStripe();
  const session = await stripe.checkout.sessions.create({
    mode: "checkout",
    customer_email: input.email,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "eur",
          unit_amount: PRICE_CENTS,
          product_data: {
            name: input.productName,
            description: "Cours particulier d'une heure à Toulouse",
          },
        },
      },
    ],
    success_url: `${input.origin}/reservation/confirmation?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${input.origin}/professeurs/${input.teacherSlug}?paiement=annule`,
    metadata: {
      bookingId: input.bookingId,
      userId: String(input.userId),
    },
    expires_at: Math.floor(Date.now() / 1000) + 31 * 60,
  });

  if (!session.url) throw new Error("Stripe n'a pas renvoyé d'URL de paiement");
  return session.url;
}

type FulfillResult =
  | { booking: BookingRow; pending: false }
  | { booking: null; pending: boolean };

/** Vérifie une session Stripe payée puis confirme la réservation correspondante. */
export async function fulfillStripeSession(
  session: Stripe.Checkout.Session,
  expectedUserId?: number,
): Promise<FulfillResult> {
  if (session.payment_status !== "paid") {
    return { booking: null, pending: true };
  }
  if (session.amount_total !== PRICE_CENTS || session.currency !== "eur") {
    return { booking: null, pending: false };
  }

  const bookingId = session.metadata?.bookingId;
  const userId = Number(session.metadata?.userId);
  if (!bookingId || !Number.isFinite(userId)) return { booking: null, pending: false };
  if (expectedUserId !== undefined && userId !== expectedUserId) return { booking: null, pending: false };

  const existing = await getBookingById(bookingId);
  if (!existing || existing.user_id !== userId || existing.amount_cents !== PRICE_CENTS) {
    return { booking: null, pending: false };
  }

  const booking = await confirmBooking(bookingId, "stripe", session.id);
  return booking ? { booking, pending: false } : { booking: null, pending: false };
}

export async function confirmStripeSession(sessionId: string, expectedUserId?: number): Promise<FulfillResult> {
  const session = await getStripe().checkout.sessions.retrieve(sessionId);
  return fulfillStripeSession(session, expectedUserId);
}
