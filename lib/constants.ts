export const PRICE_CENTS = 2500;
export const PRICE_LABEL = "25\u00a0€";
export const TEACHER_PAY_CENTS = 1300;
export const TEACHER_PAY_LABEL = "13\u00a0€";
export const COURSE_DURATION_MINUTES = 60;
export const CONTACT_EMAIL = "bonjour@courstoulousains.fr";

export function formatEuros(cents: number): string {
  const hasCents = cents % 100 !== 0;
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: hasCents ? 2 : 0,
  }).format(cents / 100);
}
