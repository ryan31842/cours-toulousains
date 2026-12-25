import { CONTACT_EMAIL, COURSE_DURATION_MINUTES, formatEuros } from "./constants";
import { dbGet } from "./db";
import { SITE_NAME, getSiteOrigin } from "./seo";
import { formatLongSlot } from "./time";

const BREVO_ENDPOINT = "https://api.brevo.com/v3/smtp/email";

/** Vrai si l'envoi d'e-mails est configuré (clé API Brevo présente). */
export function isEmailEnabled(): boolean {
  return Boolean(process.env.BREVO_API_KEY?.trim());
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function hostLabel(siteUrl: string): string {
  try {
    return new URL(siteUrl).hostname;
  } catch {
    return siteUrl;
  }
}

type EmailBody = {
  title: string;
  /** Paragraphes déjà échappés pour le HTML. */
  paragraphs: string[];
  cta?: { label: string; url: string };
  siteUrl: string;
};

function buildHtml(email: EmailBody): string {
  const footer = `${escapeHtml(SITE_NAME)} · Cours particuliers à Toulouse`;
  return [
    '<!doctype html><html lang="fr"><body style="margin:0;padding:24px;background:#faf6ef;font-family:Arial,Helvetica,sans-serif;color:#241c2b;">',
    '<div style="max-width:560px;margin:0 auto;background:#fffdfa;border:1px solid #eadfd0;border-radius:18px;padding:28px;">',
    `<p style="margin:0 0 6px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#c9522d;font-weight:700;">${escapeHtml(SITE_NAME)}</p>`,
    `<h1 style="margin:0 0 16px;font-size:22px;line-height:1.3;color:#241c2b;">${escapeHtml(email.title)}</h1>`,
    ...email.paragraphs.map(
      (paragraph) => `<p style="margin:0 0 12px;font-size:15px;line-height:1.65;color:#4c4355;">${paragraph}</p>`,
    ),
    email.cta
      ? `<p style="margin:22px 0 10px;"><a href="${escapeHtml(email.cta.url)}" style="display:inline-block;background:#5a3a78;color:#fffdfa;text-decoration:none;padding:12px 22px;border-radius:999px;font-weight:700;font-size:15px;">${escapeHtml(email.cta.label)}</a></p>`
      : "",
    `<p style="margin:20px 0 0;padding-top:14px;border-top:1px solid #eadfd0;font-size:12px;color:#756b7d;">${footer} · <a href="${escapeHtml(email.siteUrl)}" style="color:#756b7d;">${escapeHtml(hostLabel(email.siteUrl))}</a></p>`,
    "</div></body></html>",
  ].join("");
}

async function sendBrevoEmail(input: {
  to: string;
  toName?: string;
  subject: string;
  html: string;
  text: string;
}): Promise<void> {
  const apiKey = process.env.BREVO_API_KEY?.trim();
  if (!apiKey) return;
  const senderEmail = process.env.EMAIL_FROM?.trim() || CONTACT_EMAIL;
  const senderName = process.env.EMAIL_FROM_NAME?.trim() || SITE_NAME;

  const response = await fetch(BREVO_ENDPOINT, {
    method: "POST",
    headers: {
      "api-key": apiKey,
      "content-type": "application/json",
      accept: "application/json",
    },
    body: JSON.stringify({
      sender: { email: senderEmail, name: senderName },
      to: [{ email: input.to, ...(input.toName ? { name: input.toName } : {}) }],
      subject: input.subject,
      htmlContent: input.html,
      textContent: input.text,
    }),
  });

  if (!response.ok) {
    const details = await response.text().catch(() => "");
    throw new Error(`Brevo a refusé l'e-mail (${response.status}) : ${details.slice(0, 300)}`);
  }
}

export type BookingPaidInfo = {
  id: string;
  user_id: number;
  teacher_id: string;
  start_at: string;
  amount_cents: number;
  paid_at: string | null;
  payment_provider: string | null;
  payment_ref: string | null;
};

const PAID_AT_FORMAT = new Intl.DateTimeFormat("fr-FR", {
  timeZone: "Europe/Paris",
  dateStyle: "long",
  timeStyle: "short",
});

/**
 * Envoie deux e-mails quand un cours vient d'être payé :
 * un récapitulatif au parent et une alerte à l'administration.
 * Sans clé Brevo, ne fait rien. N'interrompt jamais la réservation.
 */
export async function sendBookingPaidEmails(booking: BookingPaidInfo): Promise<void> {
  if (!isEmailEnabled()) return;

  const teacherDbIdRaw = booking.teacher_id.replace(/^prof-/, "");
  const teacherDbId = /^\d+$/.test(teacherDbIdRaw) ? Number(teacherDbIdRaw) : null;

  let parent: { first_name: string; last_name: string; email: string } | undefined;
  let teacher: { first_name: string; last_name: string; subject: string } | undefined;
  let siteUrl: string;
  try {
    [parent, teacher, siteUrl] = await Promise.all([
      dbGet<{ first_name: string; last_name: string; email: string }>(
        "SELECT first_name, last_name, email FROM users WHERE id = ?",
        [booking.user_id],
      ),
      teacherDbId === null
        ? Promise.resolve(undefined)
        : dbGet<{ first_name: string; last_name: string; subject: string }>(
            "SELECT first_name, last_name, subject FROM teacher_accounts WHERE id = ?",
            [teacherDbId],
          ),
      getSiteOrigin(),
    ]);
  } catch (error) {
    console.error("Préparation des e-mails de paiement impossible :", error);
    return;
  }

  if (!parent?.email) return;

  const origin = siteUrl.replace(/\/+$/, "");
  const parentName = `${parent.first_name} ${parent.last_name}`.trim();
  const teacherName = teacher ? `${teacher.first_name} ${teacher.last_name}` : "votre professeur";
  const subjectName = teacher?.subject ?? "Cours particulier";
  const whenLabel = formatLongSlot(new Date(booking.start_at).toISOString());
  const amountLabel = formatEuros(booking.amount_cents);

  const tasks: Promise<void>[] = [];

  // 1. Confirmation au parent.
  const parentSubject = `Votre cours avec ${teacherName} est confirmé`;
  const parentText = [
    `Bonjour ${parent.first_name},`,
    "Votre cours est confirmé et payé.",
    `Professeur : ${teacherName}`,
    `Matière : ${subjectName}`,
    `Date : ${whenLabel}`,
    `Durée : ${COURSE_DURATION_MINUTES} minutes`,
    `Montant payé : ${amountLabel}`,
    `Un empêchement ? Écrivez à ${CONTACT_EMAIL} au moins 24 h avant le cours : il est remboursé intégralement.`,
    `Retrouvez votre cours : ${origin}/mes-cours`,
    SITE_NAME,
  ].join("\n");
  const parentHtml = buildHtml({
    title: "Votre cours est confirmé",
    paragraphs: [
      `Bonjour ${escapeHtml(parent.first_name)},`,
      "Votre cours est confirmé et payé. Voici le récapitulatif :",
      `<strong>Professeur :</strong> ${escapeHtml(teacherName)}<br><strong>Matière :</strong> ${escapeHtml(subjectName)}<br><strong>Date :</strong> ${escapeHtml(whenLabel)}<br><strong>Durée :</strong> ${COURSE_DURATION_MINUTES} minutes<br><strong>Montant payé :</strong> ${escapeHtml(amountLabel)}`,
      `Un empêchement ? Écrivez à <a href="mailto:${CONTACT_EMAIL}" style="color:#c9522d;">${CONTACT_EMAIL}</a> au moins 24 h avant le cours : il est remboursé intégralement.`,
    ],
    cta: { label: "Voir mes cours", url: `${origin}/mes-cours` },
    siteUrl: origin,
  });
  tasks.push(
    sendBrevoEmail({
      to: parent.email,
      toName: parentName,
      subject: parentSubject,
      html: parentHtml,
      text: parentText,
    }),
  );

  // 2. Alerte de nouveau paiement à l'administration.
  const adminEmail = (process.env.PAYMENT_NOTIFY_EMAIL?.trim() || process.env.ADMIN_EMAIL?.trim() || "").toLowerCase();
  if (adminEmail) {
    const providerLabel =
      booking.payment_provider === "stripe"
        ? "Stripe"
        : booking.payment_provider === "demo"
          ? "Démo (test)"
          : (booking.payment_provider ?? "—");
    const paidAtLabel = PAID_AT_FORMAT.format(new Date(booking.paid_at ?? Date.now()));
    const adminSubject = `Nouveau paiement de ${amountLabel} — ${parentName} avec ${teacherName}`;
    const adminText = [
      "Nouveau paiement sur Cours Toulousains.",
      `Parent : ${parentName} (${parent.email})`,
      `Professeur : ${teacherName} — ${subjectName}`,
      `Cours : ${whenLabel}`,
      `Montant : ${amountLabel}`,
      `Moyen : ${providerLabel}`,
      `Payé le : ${paidAtLabel}`,
      `Référence : ${booking.payment_ref ?? "—"}`,
      `Réservation : ${booking.id}`,
    ].join("\n");
    const adminHtml = buildHtml({
      title: "Nouveau paiement",
      paragraphs: [
        `<strong>${escapeHtml(amountLabel)}</strong> encaissés pour un cours de ${escapeHtml(subjectName)}.`,
        `<strong>Parent :</strong> ${escapeHtml(parentName)} (${escapeHtml(parent.email)})<br><strong>Professeur :</strong> ${escapeHtml(teacherName)}<br><strong>Cours :</strong> ${escapeHtml(whenLabel)}<br><strong>Moyen :</strong> ${escapeHtml(providerLabel)}<br><strong>Payé le :</strong> ${escapeHtml(paidAtLabel)}<br><strong>Référence :</strong> ${escapeHtml(booking.payment_ref ?? "—")}<br><strong>Réservation :</strong> ${escapeHtml(booking.id)}`,
      ],
      cta: { label: "Voir les paiements", url: `${origin}/admin?onglet=paiements` },
      siteUrl: origin,
    });
    tasks.push(
      sendBrevoEmail({
        to: adminEmail,
        toName: SITE_NAME,
        subject: adminSubject,
        html: adminHtml,
        text: adminText,
      }),
    );
  }

  const results = await Promise.allSettled(tasks);
  for (const result of results) {
    if (result.status === "rejected") {
      console.error("Envoi d'e-mail de paiement impossible :", result.reason);
    }
  }
}
