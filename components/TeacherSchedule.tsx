"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { COURSE_DURATION_MINUTES, PRICE_LABEL } from "@/lib/constants";
import type { SlotView } from "@/lib/slots";
import { CalendarIcon, Check, LockIcon } from "./Icons";
import TeacherImage from "./TeacherImage";
import { useSession } from "./useSession";

type TeacherSummary = {
  slug: string;
  firstName: string;
  lastName: string;
  subject: string;
  photo: string;
};

type TeacherScheduleProps = {
  teacher: TeacherSummary;
  slots: SlotView[];
};

type SlotGroup = {
  dateKey: string;
  dayLabel: string;
  slots: SlotView[];
};

export default function TeacherSchedule({ teacher, slots }: TeacherScheduleProps) {
  const session = useSession();
  const isLoggedIn = Boolean(session);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showCancelled, setShowCancelled] = useState(false);
  const [takenIds, setTakenIds] = useState<Set<string>>(() => new Set());
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Le créneau à présélectionner et le retour de paiement annulé sont lus dans l'URL côté navigateur,
  // pour que la fiche professeur reste une page statique.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const slotId = params.get("creneau");
    if (slotId) {
      const slot = slots.find((item) => item.id === slotId && item.available);
      if (slot) setSelectedId(slot.id);
    }
    setShowCancelled(params.get("paiement") === "annule");
  }, [slots]);

  const groups = useMemo<SlotGroup[]>(() => {
    const map = new Map<string, SlotGroup>();
    for (const slot of slots) {
      let group = map.get(slot.dateKey);
      if (!group) {
        group = { dateKey: slot.dateKey, dayLabel: slot.dayLabel, slots: [] };
        map.set(slot.dateKey, group);
      }
      group.slots.push(slot);
    }
    return Array.from(map.values());
  }, [slots]);

  const isAvailable = (slot: SlotView) => slot.available && !takenIds.has(slot.id);
  const selected = slots.find((slot) => slot.id === selectedId && isAvailable(slot)) ?? null;

  const loginHref = `/connexion?next=${encodeURIComponent(
    `/professeurs/${teacher.slug}${selected ? `?creneau=${selected.id}` : ""}`,
  )}`;

  function handleSelect(slotId: string) {
    setSelectedId(slotId);
    setError(null);
    if (typeof window !== "undefined" && window.matchMedia("(max-width: 960px)").matches) {
      window.setTimeout(() => {
        document.getElementById("reservation-resume")?.scrollIntoView({ behavior: "auto", block: "start" });
      }, 80);
    }
  }

  async function handleBook() {
    if (!selected || loading) return;
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slotId: selected.id }),
      });
      const data = (await response.json().catch(() => ({}))) as { checkoutUrl?: string; error?: string };

      if (response.status === 401) {
        window.location.href = loginHref;
        return;
      }

      if (!response.ok) {
        setError(data.error ?? "Une erreur est survenue. Réessayez.");
        if (response.status === 409) {
          const takenSlotId = selected.id;
          setTakenIds((previous) => new Set(previous).add(takenSlotId));
          setSelectedId(null);
        }
        setLoading(false);
        return;
      }

      if (typeof data.checkoutUrl === "string") {
        window.location.href = data.checkoutUrl;
        return;
      }

      setError("Une erreur est survenue. Réessayez.");
      setLoading(false);
    } catch {
      setError("Connexion impossible. Vérifiez votre réseau et réessayez.");
      setLoading(false);
    }
  }

  return (
    <>
      {showCancelled ? (
        <p className="notice notice-info">
          <CalendarIcon size={18} />
          Paiement annulé. Vous pouvez choisir un autre créneau ci-dessous.
        </p>
      ) : null}
      <div className="schedule-layout">
      <div className="schedule-days">
        {groups.length === 0 ? (
          <div className="schedule-empty">
            <CalendarIcon size={26} />
            <div>
              <strong>Aucun créneau disponible pour le moment.</strong>
              <p>
                {teacher.firstName} n&apos;a pas de disponibilité dans les prochains jours. Écrivez-nous et nous vous
                préviendrons dès qu&apos;un créneau s&apos;ouvre.
              </p>
            </div>
          </div>
        ) : (
          groups.map((group) => (
            <div className="day-card" key={group.dateKey}>
              <h3 className="day-title">
                <CalendarIcon size={19} />
                {group.dayLabel}
              </h3>
              <div className="slot-row">
                {group.slots.map((slot) => {
                  const available = isAvailable(slot);
                  const active = selectedId === slot.id && available;
                  return (
                    <button
                      key={slot.id}
                      type="button"
                      className={`slot${active ? " is-selected" : ""}`}
                      disabled={!available}
                      aria-pressed={active}
                      data-slot-id={slot.id}
                      data-available={available ? "true" : "false"}
                      onClick={() => handleSelect(slot.id)}
                    >
                      <span className="slot-time">{slot.timeLabel}</span>
                      <span className="slot-state">{available ? (active ? "Sélectionné" : "Libre") : "Réservé"}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>

      <aside className="booking-summary" id="reservation-resume" aria-label="Récapitulatif de réservation">
        <h3>Votre réservation</h3>

        <div className="summary-teacher">
          <span className="summary-avatar">
            <TeacherImage teacher={teacher} alt="" sizes="56px" />
          </span>
          <span>
            <strong>
              {teacher.firstName} {teacher.lastName}
            </strong>
            <small>{teacher.subject}</small>
          </span>
        </div>

        <div className="summary-divider" />

        {selected ? (
          <div className="summary-slot">
            <span className="summary-slot-label">
              <Check size={14} /> Créneau choisi
            </span>
            <strong>{selected.dayLabel}</strong>
            <span>
              {selected.timeLabel} – {selected.endTimeLabel} · {COURSE_DURATION_MINUTES} min
            </span>
          </div>
        ) : (
          <div className="summary-placeholder">
            <CalendarIcon size={20} />
            <span>Sélectionnez un créneau dans l&apos;emploi du temps.</span>
          </div>
        )}

        <div className="summary-lines">
          <div className="summary-line">
            <span>Cours particulier · 1 h</span>
            <span>{PRICE_LABEL}</span>
          </div>
          <div className="summary-line summary-total">
            <span>Total à régler</span>
            <strong>{PRICE_LABEL}</strong>
          </div>
        </div>

        {error ? (
          <p className="form-error summary-error" role="alert">
            {error}
          </p>
        ) : null}

        {isLoggedIn ? (
          <button
            type="button"
            className="btn btn-primary btn-lg btn-block"
            onClick={handleBook}
            disabled={!selected || loading}
          >
            <LockIcon size={18} />
            {loading ? "Ouverture du paiement…" : `Réserver et payer ${PRICE_LABEL}`}
          </button>
        ) : selected ? (
          <Link href={loginHref} className="btn btn-primary btn-lg btn-block">
            <LockIcon size={18} />
            Se connecter pour réserver
          </Link>
        ) : (
          <button type="button" className="btn btn-primary btn-lg btn-block" disabled>
            Choisissez un créneau
          </button>
        )}

        <p className="summary-note">
          {isLoggedIn
            ? `Paiement unique de ${PRICE_LABEL}. Annulation gratuite jusqu'à 24 h avant le cours.`
            : "Vous reviendrez sur ce créneau après connexion pour finaliser le paiement."}
        </p>
      </aside>
      </div>
    </>
  );
}
