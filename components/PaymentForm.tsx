"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { CreditCard, LockIcon } from "./Icons";

type PaymentFormProps = {
  bookingId: string;
  amountLabel: string;
  defaultCardName: string;
};

export default function PaymentForm({ bookingId, amountLabel, defaultCardName }: PaymentFormProps) {
  const router = useRouter();
  const [cardName, setCardName] = useState(defaultCardName);
  const [cardNumber, setCardNumber] = useState("4242 4242 4242 4242");
  const [expiry, setExpiry] = useState("12/34");
  const [cvc, setCvc] = useState("123");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function handleCardNumber(value: string) {
    const digits = value.replace(/\D/g, "").slice(0, 16);
    setCardNumber(digits.replace(/(\d{4})(?=\d)/g, "$1 "));
  }

  function handleExpiry(value: string) {
    const digits = value.replace(/\D/g, "").slice(0, 4);
    setExpiry(digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    setError(null);

    if (cardName.trim().length < 2) {
      setError("Indiquez le nom inscrit sur la carte.");
      return;
    }
    if (cardNumber.replace(/\D/g, "").length !== 16) {
      setError("Le numéro de carte doit contenir 16 chiffres.");
      return;
    }
    const expiryMatch = expiry.match(/^(0[1-9]|1[0-2])\/(\d{2})$/);
    if (!expiryMatch) {
      setError("La date d'expiration doit être au format MM/AA.");
      return;
    }
    const now = new Date();
    const expiryDate = new Date(2000 + Number(expiryMatch[2]), Number(expiryMatch[1]), 1);
    if (expiryDate <= now) {
      setError("Cette carte est expirée. Utilisez une autre carte de test.");
      return;
    }
    if (!/^\d{3,4}$/.test(cvc)) {
      setError("Le code de sécurité doit contenir 3 chiffres.");
      return;
    }

    setLoading(true);
    try {
      // Les informations de carte saisies restent dans le navigateur : rien n'est envoyé ni stocké.
      const response = await fetch(`/api/bookings/${encodeURIComponent(bookingId)}/payer-demo`, {
        method: "POST",
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };

      if (response.status === 401) {
        window.location.href = `/connexion?next=${encodeURIComponent(`/paiement/${bookingId}`)}`;
        return;
      }
      if (!response.ok) {
        setError(data.error ?? "Le paiement n'a pas abouti. Réessayez.");
        setLoading(false);
        return;
      }

      router.push(`/reservation/confirmation?booking=${encodeURIComponent(bookingId)}`);
      router.refresh();
    } catch {
      setError("Connexion impossible. Vérifiez votre réseau et réessayez.");
      setLoading(false);
    }
  }

  return (
    <form className="pay-form" onSubmit={handleSubmit} noValidate>
      <div className="demo-banner" role="note">
        <span className="demo-banner-icon">
          <CreditCard size={20} />
        </span>
        <div>
          <strong>Paiement de démonstration</strong>
          <p>
            Aucun débit réel n&apos;est effectué. Les champs sont pré-remplis avec une carte de test. Le paiement en
            ligne réel s&apos;active dès que le compte Stripe est relié au site.
          </p>
        </div>
      </div>

      {error ? (
        <p className="form-error" role="alert">
          {error}
        </p>
      ) : null}

      <div className="field">
        <label htmlFor="cardName">Nom du titulaire</label>
        <input
          id="cardName"
          name="cardName"
          type="text"
          value={cardName}
          onChange={(event) => setCardName(event.target.value)}
          autoComplete="off"
          maxLength={80}
          required
        />
      </div>

      <div className="field">
        <label htmlFor="cardNumber">Numéro de carte</label>
        <div className="input-with-icon">
          <CreditCard size={19} />
          <input
            id="cardNumber"
            name="cardNumber"
            type="text"
            inputMode="numeric"
            value={cardNumber}
            onChange={(event) => handleCardNumber(event.target.value)}
            autoComplete="off"
            placeholder="4242 4242 4242 4242"
            maxLength={19}
            required
          />
        </div>
      </div>

      <div className="field-row">
        <div className="field">
          <label htmlFor="expiry">Expiration</label>
          <input
            id="expiry"
            name="expiry"
            type="text"
            inputMode="numeric"
            value={expiry}
            onChange={(event) => handleExpiry(event.target.value)}
            autoComplete="off"
            placeholder="MM/AA"
            maxLength={5}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="cvc">Code de sécurité</label>
          <input
            id="cvc"
            name="cvc"
            type="text"
            inputMode="numeric"
            value={cvc}
            onChange={(event) => setCvc(event.target.value.replace(/\D/g, "").slice(0, 4))}
            autoComplete="off"
            placeholder="123"
            maxLength={4}
            required
          />
        </div>
      </div>

      <div className="accepted-cards" aria-label="Cartes acceptées">
        <span>CB</span>
        <span>Visa</span>
        <span>Mastercard</span>
      </div>

      <button type="submit" className="btn btn-primary btn-lg btn-block pay-submit" disabled={loading}>
        <LockIcon size={18} />
        {loading ? "Paiement en cours…" : `Payer ${amountLabel}`}
      </button>

      <p className="pay-note">
        En validant, vous réservez définitivement ce créneau. Vous serez redirigé vers la confirmation.
      </p>
    </form>
  );
}
