/** Outils RIB (titulaire, IBAN, BIC) partagés entre le navigateur et le serveur. */

export type Rib = {
  holder: string;
  iban: string;
  bic: string | null;
};

// Longueurs officielles des IBAN les plus courants (France et pays voisins).
const IBAN_LENGTHS: Record<string, number> = {
  FR: 27,
  MC: 27,
  BE: 16,
  LU: 20,
  DE: 22,
  CH: 21,
  ES: 24,
  IT: 27,
  PT: 25,
  GB: 22,
};

/** Retire espaces et tirets, et met l'IBAN en majuscules. */
export function normalizeIban(value: unknown): string {
  return typeof value === "string" ? value.replace(/[\s.-]+/g, "").toUpperCase() : "";
}

/** Retire les espaces et met le BIC en majuscules. */
export function normalizeBic(value: unknown): string {
  return typeof value === "string" ? value.replace(/\s+/g, "").toUpperCase() : "";
}

/** IBAN lisible, par groupes de 4 caractères. */
export function formatIban(value: string): string {
  return normalizeIban(value)
    .replace(/(.{4})/g, "$1 ")
    .trim();
}

/** Vérifie la forme de l'IBAN et sa clé de contrôle (modulo 97). */
export function isValidIban(value: string): boolean {
  const iban = normalizeIban(value);
  if (!/^[A-Z]{2}[0-9]{2}[A-Z0-9]{11,30}$/.test(iban)) return false;
  const expectedLength = IBAN_LENGTHS[iban.slice(0, 2)];
  if (expectedLength && iban.length !== expectedLength) return false;

  // Déplace les 4 premiers caractères à la fin, puis convertit les lettres en chiffres (A=10 … Z=35).
  const rearranged = iban.slice(4) + iban.slice(0, 4);
  let remainder = 0;
  for (const char of rearranged) {
    const code = char.charCodeAt(0);
    const digits = code >= 65 ? String(code - 55) : char;
    for (const digit of digits) {
      remainder = (remainder * 10 + Number(digit)) % 97;
    }
  }
  return remainder === 1;
}

/** BIC : 8 ou 11 caractères (ex. : BNPAFRPP ou BNPAFRPPXXX). */
export function isValidBic(value: string): boolean {
  return /^[A-Z]{6}[A-Z0-9]{2}([A-Z0-9]{3})?$/.test(normalizeBic(value));
}

export type RibValidation = { ok: true; rib: Rib } | { ok: false; error: string };

/**
 * Contrôle le titulaire, l'IBAN et le BIC (inscription prof ou modification dans l'espace prof).
 * L'IBAN est facultatif : sans IBAN, aucun RIB n'est enregistré (sauf si requireIban est demandé).
 */
export function validateRib(
  input: { holder?: unknown; iban?: unknown; bic?: unknown },
  options: { requireIban?: boolean } = {},
): RibValidation {
  const holder = typeof input.holder === "string" ? input.holder.trim().replace(/[ \t]+/g, " ") : "";
  const iban = normalizeIban(input.iban);

  if (!iban) {
    if (options.requireIban) {
      return { ok: false, error: "Indiquez votre IBAN (visible sur votre RIB)." };
    }
    return { ok: true, rib: { holder: "", iban: "", bic: null } };
  }

  if (holder.length < 2 || holder.length > 80) {
    return { ok: false, error: "Indiquez le titulaire du compte (le nom écrit sur votre RIB)." };
  }
  if (!isValidIban(iban)) {
    return { ok: false, error: "L'IBAN n'est pas valide. Vérifiez les chiffres ou copiez-le depuis votre RIB." };
  }

  const bic = normalizeBic(input.bic);
  if (bic && !isValidBic(bic)) {
    return { ok: false, error: "Le BIC n'est pas valide (8 ou 11 caractères, par exemple BNPAFRPP)." };
  }

  return { ok: true, rib: { holder, iban, bic: bic || null } };
}
