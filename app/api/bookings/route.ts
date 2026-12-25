import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { createPendingBooking } from "@/lib/bookings";
import { dbRun } from "@/lib/db";
import { createStripeCheckout, isStripeEnabled } from "@/lib/payments";
import { revalidateTeacherPage } from "@/lib/revalidate";
import { getRequestOrigin } from "@/lib/site";
import { findBookableSlot } from "@/lib/slots";
import { findApprovedTeacherById } from "@/lib/enseignants";

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Connectez-vous pour réserver un cours." }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  const slotId = typeof body.slotId === "string" ? body.slotId : "";
  const separator = slotId.lastIndexOf("_");
  const teacherId = separator === -1 ? "" : slotId.slice(0, separator);
  const teacher = await findApprovedTeacherById(teacherId);

  if (!teacher) {
    return NextResponse.json({ error: "Créneau invalide." }, { status: 400 });
  }

  const slot = findBookableSlot(teacher, slotId);
  if (!slot) {
    return NextResponse.json(
      { error: "Ce créneau n'est plus disponible. Choisissez-en un autre." },
      { status: 409 },
    );
  }

  const booking = await createPendingBooking({
    userId: user.id,
    teacherId: teacher.id,
    slotId: slot.id,
    startISO: slot.startISO,
  });

  if (!booking) {
    return NextResponse.json(
      { error: "Ce créneau vient d'être réservé. Choisissez-en un autre." },
      { status: 409 },
    );
  }

  // La fiche publique du prof est statique : on la régénère pour barrer le créneau tout de suite.
  revalidateTeacherPage(teacher.slug);

  if (isStripeEnabled()) {
    try {
      const checkoutUrl = await createStripeCheckout({
        bookingId: booking.id,
        userId: user.id,
        email: user.email,
        productName: `Cours particulier avec ${teacher.firstName} ${teacher.lastName} (${teacher.subject}) — ${slot.dayLabel} à ${slot.timeLabel}`,
        teacherSlug: teacher.slug,
        origin: getRequestOrigin(request.headers),
      });
      return NextResponse.json({ checkoutUrl });
    } catch (error) {
      console.error("Stripe checkout error:", error);
      await dbRun("DELETE FROM bookings WHERE id = ? AND status = 'pending'", [booking.id]);
      revalidateTeacherPage(teacher.slug);
      return NextResponse.json(
        { error: "Le paiement n'a pas pu être ouvert. Réessayez dans un instant." },
        { status: 500 },
      );
    }
  }

  return NextResponse.json({ checkoutUrl: `/paiement/${booking.id}` });
}
