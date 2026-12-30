"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { setSession } from "./useSession";
import {
  DEFAULT_DAY_TIMES,
  LEVEL_OPTIONS,
  MODE_OPTIONS,
  TIME_OPTIONS,
  WEEK_DAY_OPTIONS,
  formatHourLabel,
} from "@/lib/teacherOptions";
import { TEACHER_PAY_LABEL } from "@/lib/constants";
import { formatIban, validateRib } from "@/lib/rib";
import {
  ArrowRight,
  Bell,
  CalendarIcon,
  Check,
  CreditCard,
  FileText,
  GraduationCap,
  Mail,
  UserRound,
} from "./Icons";

const STEP_META = [
  { label: "CV", icon: FileText },
  { label: "Emploi du temps", icon: CalendarIcon },
  { label: "Professions", icon: GraduationCap },
  { label: "Email", icon: Mail },
  { label: "RIB", icon: CreditCard },
  { label: "Notifications", icon: Bell },
];

const STEP_TITLES = [
  "Votre CV",
  "Votre emploi du temps",
  "Vos professions",
  "Votre adresse email",
  "Votre RIB",
  "Activez vos notifications",
];
const STEP_DESCRIPTIONS = [
  "Déposez votre CV PDF si vous en avez un, ajoutez votre photo (obligatoire), puis présentez votre parcours. Les parents verront cette présentation sur votre fiche une fois validée.",
  "Choisissez vos jours et vos heures habituelles. Les parents pourront réserver ces créneaux sur les 14 prochains jours.",
  "Indiquez ce que vous enseignez, les niveaux que vous accompagnez et où vous donnez cours.",
  "Votre email sert d'identifiant de connexion et reste privé. Choisissez aussi votre mot de passe.",
  `Votre RIB sert uniquement à vous verser ${TEACHER_PAY_LABEL} par heure enseignée. Il reste privé : il n'apparaît jamais sur votre fiche publique. Facultatif : vous pouvez aussi l'ajouter plus tard depuis votre espace prof.`,
  "Vérifiez votre fiche, activez vos notifications, puis envoyez-la. L'administration la valide avant sa publication auprès des parents.",
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type CvFileState = { name: string; type: string; dataBase64: string; size: number };

function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace(".", ",")} Mo`;
}

async function resizePhoto(file: File): Promise<string> {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    throw new Error("Choisissez une photo JPG, PNG ou WebP.");
  }
  if (file.size > 8 * 1024 * 1024) {
    throw new Error("La photo est trop lourde (8 Mo maximum).");
  }
  const bitmap = await createImageBitmap(file);
  const size = 600;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (!context) {
    bitmap.close();
    throw new Error("Impossible de préparer la photo.");
  }
  const scale = Math.max(size / bitmap.width, size / bitmap.height);
  const drawWidth = bitmap.width * scale;
  const drawHeight = bitmap.height * scale;
  context.drawImage(bitmap, (size - drawWidth) / 2, (size - drawHeight) / 2, drawWidth, drawHeight);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.84);
}

function readCvFile(file: File): Promise<CvFileState> {
  return new Promise((resolve, reject) => {
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      reject(new Error("Le CV doit être un fichier PDF."));
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      reject(new Error("Le CV PDF ne doit pas dépasser 2 Mo."));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Impossible de lire le fichier CV."));
    reader.onload = () => {
      const result = String(reader.result ?? "");
      const base64 = result.split(",")[1] ?? "";
      if (!base64) {
        reject(new Error("Le fichier CV est vide."));
        return;
      }
      resolve({ name: file.name, type: "application/pdf", dataBase64: base64, size: file.size });
    };
    reader.readAsDataURL(file);
  });
}

export default function TeacherOnboarding() {
  const router = useRouter();
  const topRef = useRef<HTMLDivElement>(null);

  const [step, setStep] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Étape 1 : CV
  const [diplomas, setDiplomas] = useState("");
  const [experienceYears, setExperienceYears] = useState("");
  const [cvSummary, setCvSummary] = useState("");
  const [cvFile, setCvFile] = useState<CvFileState | null>(null);
  const [cvError, setCvError] = useState<string | null>(null);
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const [photoBusy, setPhotoBusy] = useState(false);

  // Étape 2 : emploi du temps
  const [schedule, setSchedule] = useState<Record<number, string[]>>({});

  // Étape 3 : professions
  const [subject, setSubject] = useState("");
  const [levels, setLevels] = useState<string[]>([]);
  const [modes, setModes] = useState<string[]>([]);
  const [neighborhood, setNeighborhood] = useState("");

  // Étape 4 : email
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");

  // Étape 5 : RIB
  const [ribHolder, setRibHolder] = useState("");
  const [ribIban, setRibIban] = useState("");
  const [ribBic, setRibBic] = useState("");

  // Étape 6 : notifications
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  function scrollTop() {
    window.setTimeout(() => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 30);
  }

  function goToStep(next: number) {
    // Préremplit le titulaire du RIB avec le prénom et le nom saisis à l'étape Email.
    if (next === 5 && !ribHolder.trim()) {
      const fullName = `${firstName.trim()} ${lastName.trim()}`.trim();
      if (fullName) setRibHolder(fullName);
    }
    setStep(next);
    setError(null);
    scrollTop();
  }

  function toggleDay(day: number) {
    setError(null);
    setSchedule((previous) => {
      const next = { ...previous };
      if (next[day]) {
        delete next[day];
      } else {
        next[day] = [...DEFAULT_DAY_TIMES];
      }
      return next;
    });
  }

  function toggleTime(day: number, time: string) {
    setSchedule((previous) => {
      const current = previous[day] ?? [];
      const nextTimes = current.includes(time)
        ? current.filter((item) => item !== time)
        : [...current, time].sort();
      return { ...previous, [day]: nextTimes };
    });
  }

  function toggleLevel(level: string) {
    setLevels((previous) => (previous.includes(level) ? previous.filter((item) => item !== level) : [...previous, level]));
  }

  function toggleMode(mode: string) {
    setModes((previous) => (previous.includes(mode) ? previous.filter((item) => item !== mode) : [...previous, mode]));
  }

  async function handlePhotoChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setError(null);
    setPhotoBusy(true);
    try {
      setPhotoDataUrl(await resizePhoto(file));
    } catch (photoError) {
      setError(photoError instanceof Error ? photoError.message : "Impossible de charger la photo.");
    } finally {
      setPhotoBusy(false);
      event.target.value = "";
    }
  }

  async function handleCvChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setCvError(null);
    setError(null);
    try {
      setCvFile(await readCvFile(file));
    } catch (fileError) {
      setCvError(fileError instanceof Error ? fileError.message : "Impossible de charger le CV.");
    } finally {
      event.target.value = "";
    }
  }

  function validateStep(current: number): string | null {
    if (current === 1) {
      if (diplomas.trim().length < 2) return "Indiquez votre diplôme principal (ex. : Master MEEF Mathématiques).";
      const years = Number(experienceYears);
      if (experienceYears.trim() === "" || !Number.isInteger(years) || years < 0 || years > 60) {
        return "Indiquez un nombre d'années d'expérience entre 0 et 60.";
      }
      if (cvSummary.trim().length < 20) return "Présentez votre parcours et votre méthode en 20 caractères minimum.";
      if (photoBusy) return "Patientez, votre photo est en cours de préparation.";
      if (!photoDataUrl) return "Ajoutez votre photo de profil : elle est obligatoire pour publier votre fiche.";
      return null;
    }
    if (current === 2) {
      const hasSlot = WEEK_DAY_OPTIONS.some((day) => (schedule[day.value] ?? []).length > 0);
      if (!hasSlot) return "Choisissez au moins un jour, puis une heure disponible.";
      return null;
    }
    if (current === 3) {
      if (subject.trim().length < 2) return "Indiquez la matière principale que vous enseignez.";
      if (levels.length === 0) return "Choisissez au moins un niveau.";
      if (modes.length === 0) return "Choisissez au moins un format de cours.";
      if (neighborhood.trim().length < 2) return "Indiquez vos quartiers ou votre secteur à Toulouse.";
      return null;
    }
    if (current === 4) {
      if (firstName.trim().length < 2) return "Indiquez votre prénom.";
      if (lastName.trim().length < 2) return "Indiquez votre nom.";
      if (!EMAIL_PATTERN.test(email.trim())) return "Indiquez une adresse email valide.";
      if (password.length < 8) return "Choisissez un mot de passe de 8 caractères minimum.";
      if (password !== passwordConfirm) return "Les deux mots de passe ne sont pas identiques.";
      return null;
    }
    if (current === 5) {
      const check = validateRib({ holder: ribHolder, iban: ribIban, bic: ribBic });
      return check.ok ? null : check.error;
    }
    if (current === 6 && !notificationsEnabled) return "Activez les notifications pour finaliser votre inscription.";
    return null;
  }

  async function handleSubmit() {
    if (submitting) return;
    const message = validateStep(6);
    if (message) {
      setError(message);
      return;
    }
    setSubmitting(true);
    setError(null);

    const activeSchedule = WEEK_DAY_OPTIONS.map((day) => ({
      day: day.value,
      times: [...(schedule[day.value] ?? [])].sort(),
    })).filter((day) => day.times.length > 0);

    try {
      const response = await fetch("/api/prof/inscription", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email: email.trim(),
          password,
          subject: subject.trim(),
          levels,
          modes,
          neighborhood: neighborhood.trim(),
          diplomas: diplomas.trim(),
          experienceYears: Number(experienceYears),
          cvSummary: cvSummary.trim(),
          schedule: activeSchedule,
          notificationsEnabled,
          photoDataUrl,
          cvFile,
          ribHolder: ribHolder.trim(),
          ribIban,
          ribBic,
        }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        redirect?: string;
        user?: { firstName?: string; role?: string };
      };
      if (!response.ok) {
        setError(data.error ?? "L'inscription n'a pas abouti. Réessayez.");
        setSubmitting(false);
        return;
      }
      // Met à jour l'en-tête tout de suite, sans attendre un rechargement de page.
      if (data.user?.firstName) {
        setSession({ firstName: data.user.firstName, role: "teacher", unreadCount: 0 });
      }
      router.push(data.redirect ?? "/prof/espace?bienvenue=1");
      router.refresh();
    } catch {
      setError("Connexion impossible. Vérifiez votre réseau et réessayez.");
      setSubmitting(false);
    }
  }

  function handleNext(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    const message = validateStep(step);
    if (message) {
      setError(message);
      return;
    }
    if (step < 6) {
      goToStep(step + 1);
    } else {
      void handleSubmit();
    }
  }

  const activeDays = WEEK_DAY_OPTIONS.filter((day) => (schedule[day.value] ?? []).length > 0);

  return (
    <div className="onboarding" ref={topRef}>
      <ol className="stepper" aria-label="Étapes de l'inscription">
        {STEP_META.map((meta, index) => {
          const number = index + 1;
          const done = number < step;
          const current = number === step;
          const Icon = meta.icon;
          return (
            <li key={meta.label} className={`step-item${current ? " is-current" : ""}${done ? " is-done" : ""}`}>
              <button
                type="button"
                onClick={() => done && goToStep(number)}
                disabled={!done}
                aria-current={current ? "step" : undefined}
              >
                <span className="step-bubble">{done ? <Check size={15} /> : <Icon size={16} />}</span>
                <span className="step-name">
                  <small>{String(number).padStart(2, "0")}</small>
                  {meta.label}
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <form className="onboarding-card" onSubmit={handleNext} noValidate>
        <div className="onboarding-step-head">
          <span className="onboarding-count">
            Étape {step} sur 6 · {STEP_META[step - 1].label}
          </span>
          <h2>{STEP_TITLES[step - 1]}</h2>
          <p>{STEP_DESCRIPTIONS[step - 1]}</p>
        </div>

        {step === 1 ? (
          <div className="onboarding-fields">
            <div className="upload-box">
              <div className="upload-box-head">
                <span className="upload-icon">
                  <FileText size={22} />
                </span>
                <div>
                  <strong>
                    CV en PDF <span>(optionnel)</span>
                  </strong>
                  <small>PDF, 2 Mo maximum. Sans PDF, le CV structuré ci-dessous suffit.</small>
                </div>
              </div>
              {cvFile ? (
                <div className="file-chip">
                  <FileText size={16} />
                  <span>
                    <strong>{cvFile.name}</strong>
                    <small>{formatFileSize(cvFile.size)}</small>
                  </span>
                  <button type="button" className="file-remove" onClick={() => setCvFile(null)}>
                    Retirer
                  </button>
                </div>
              ) : (
                <label className="btn btn-ghost btn-sm upload-btn" htmlFor="cvInput">
                  Choisir un CV PDF
                </label>
              )}
              <input id="cvInput" type="file" accept="application/pdf,.pdf" className="visually-hidden" onChange={handleCvChange} />
              {cvError ? (
                <p className="field-inline-error" role="alert">
                  {cvError}
                </p>
              ) : null}
            </div>

            <div className="field-row">
              <div className="field">
                <label htmlFor="diplomas">Diplôme principal</label>
                <input
                  id="diplomas"
                  value={diplomas}
                  onChange={(event) => setDiplomas(event.target.value)}
                  placeholder="Master MEEF Mathématiques"
                  maxLength={120}
                />
              </div>
              <div className="field">
                <label htmlFor="experienceYears">Années d&apos;expérience</label>
                <input
                  id="experienceYears"
                  type="number"
                  min={0}
                  max={60}
                  value={experienceYears}
                  onChange={(event) => setExperienceYears(event.target.value)}
                  placeholder="5"
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="cvSummary">Votre parcours et votre méthode</label>
              <textarea
                id="cvSummary"
                rows={5}
                value={cvSummary}
                onChange={(event) => setCvSummary(event.target.value)}
                maxLength={2000}
                placeholder="Diplômé(e) de…, j'enseigne depuis… Ma méthode : partir des exercices de l'élève, expliquer autrement, puis vérifier qu'il sait refaire seul."
              />
              <span className="field-hint">{cvSummary.trim().length}/2000 caractères · 20 caractères minimum</span>
            </div>

            <div className="photo-field">
              <div className="photo-preview">
                {photoDataUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={photoDataUrl} alt="Aperçu de votre photo de profil" />
                ) : (
                  <UserRound size={34} />
                )}
              </div>
              <div className="photo-field-text">
                <strong>
                  Votre photo <span className="required-tag">(obligatoire)</span>
                </strong>
                <p>
                  Une photo nette de votre visage est obligatoire : les parents doivent pouvoir vous reconnaître. Elle
                  est recadrée en carré.
                </p>
                <div className="photo-field-actions">
                  <label className="btn btn-ghost btn-sm" htmlFor="photoInput">
                    {photoBusy ? "Préparation…" : photoDataUrl ? "Changer la photo" : "Ajouter une photo"}
                  </label>
                </div>
              </div>
              <input
                id="photoInput"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="visually-hidden"
                onChange={handlePhotoChange}
              />
            </div>
          </div>
        ) : null}

        {step === 2 ? (
          <div className="onboarding-fields">
            <p className="schedule-hint">
              <CalendarIcon size={16} />
              Cliquez sur un jour pour l&apos;activer, puis cochez vos heures. Les heures par défaut sont 17h00 et 18h00.
            </p>
            <div className="schedule-builder">
              {WEEK_DAY_OPTIONS.map((day) => {
                const selectedTimes = schedule[day.value] ?? [];
                const active = day.value in schedule;
                return (
                  <div className={`schedule-day${active ? " is-active" : ""}`} key={day.value}>
                    <button
                      type="button"
                      className="schedule-day-toggle"
                      aria-pressed={active}
                      onClick={() => toggleDay(day.value)}
                    >
                      <span className="schedule-check">{active ? <Check size={14} /> : null}</span>
                      <span className="schedule-day-name">{day.label}</span>
                      {active && selectedTimes.length === 0 ? (
                        <small className="schedule-warn">Choisissez une heure</small>
                      ) : null}
                    </button>
                    {active ? (
                      <div className="time-chips">
                        {TIME_OPTIONS.map((time) => {
                          const on = selectedTimes.includes(time);
                          return (
                            <button
                              type="button"
                              key={time}
                              className={`time-chip${on ? " is-selected" : ""}`}
                              aria-pressed={on}
                              onClick={() => toggleTime(day.value, time)}
                            >
                              {formatHourLabel(time)}
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <span className="schedule-off">Indisponible</span>
                    )}
                  </div>
                );
              })}
            </div>
            <p className="field-hint">
              {activeDays.length === 0
                ? "Aucun jour sélectionné pour le moment."
                : `${activeDays.length} jour${activeDays.length > 1 ? "s" : ""} sélectionné${activeDays.length > 1 ? "s" : ""}. Un jour sans heure ne sera pas proposé aux parents.`}
            </p>
          </div>
        ) : null}

        {step === 3 ? (
          <div className="onboarding-fields">
            <div className="field">
              <label htmlFor="subject">Matière principale</label>
              <input
                id="subject"
                value={subject}
                onChange={(event) => setSubject(event.target.value)}
                placeholder="Mathématiques"
                maxLength={60}
              />
            </div>

            <div className="field">
              <label>Niveaux accompagnés</label>
              <div className="chip-options">
                {LEVEL_OPTIONS.map((level) => {
                  const on = levels.includes(level);
                  return (
                    <button
                      type="button"
                      key={level}
                      className={`choice-chip${on ? " is-selected" : ""}`}
                      aria-pressed={on}
                      onClick={() => toggleLevel(level)}
                    >
                      {on ? <Check size={14} /> : null}
                      {level}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="field">
              <label>Format des cours</label>
              <div className="chip-options">
                {MODE_OPTIONS.map((mode) => {
                  const on = modes.includes(mode);
                  return (
                    <button
                      type="button"
                      key={mode}
                      className={`choice-chip${on ? " is-selected" : ""}`}
                      aria-pressed={on}
                      onClick={() => toggleMode(mode)}
                    >
                      {on ? <Check size={14} /> : null}
                      {mode}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="field">
              <label htmlFor="neighborhood">Quartiers ou secteur à Toulouse</label>
              <input
                id="neighborhood"
                value={neighborhood}
                onChange={(event) => setNeighborhood(event.target.value)}
                placeholder="Capitole, Carmes, Saint-Étienne"
                maxLength={100}
              />
              <span className="field-hint">Séparez plusieurs quartiers par des virgules.</span>
            </div>
          </div>
        ) : null}

        {step === 4 ? (
          <div className="onboarding-fields">
            <div className="field-row">
              <div className="field">
                <label htmlFor="firstName">Prénom</label>
                <input
                  id="firstName"
                  autoComplete="given-name"
                  value={firstName}
                  onChange={(event) => setFirstName(event.target.value)}
                  placeholder="Camille"
                  maxLength={40}
                />
              </div>
              <div className="field">
                <label htmlFor="lastName">Nom</label>
                <input
                  id="lastName"
                  autoComplete="family-name"
                  value={lastName}
                  onChange={(event) => setLastName(event.target.value)}
                  placeholder="Moreau"
                  maxLength={40}
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="email">Adresse email</label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="camille.moreau@email.fr"
                maxLength={254}
              />
              <span className="field-hint">
                Votre email sert d&apos;identifiant de connexion. Il n&apos;est pas affiché sur votre fiche publique.
              </span>
            </div>

            <div className="field-row">
              <div className="field">
                <label htmlFor="password">Mot de passe</label>
                <input
                  id="password"
                  type="password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="8 caractères minimum"
                  maxLength={100}
                />
              </div>
              <div className="field">
                <label htmlFor="passwordConfirm">Confirmer le mot de passe</label>
                <input
                  id="passwordConfirm"
                  type="password"
                  autoComplete="new-password"
                  value={passwordConfirm}
                  onChange={(event) => setPasswordConfirm(event.target.value)}
                  placeholder="Répétez le mot de passe"
                  maxLength={100}
                />
              </div>
            </div>
          </div>
        ) : null}

        {step === 5 ? (
          <div className="onboarding-fields">
            <p className="schedule-hint">
              <CreditCard size={16} />
              Facultatif : vous pouvez indiquer votre RIB maintenant ou plus tard depuis votre espace prof. IBAN et
              BIC se trouvent sur votre relevé d&apos;identité bancaire. Ils servent uniquement à vous verser{" "}
              {TEACHER_PAY_LABEL} par heure enseignée et ne sont jamais visibles par les parents.
            </p>
            <div className="field">
              <label htmlFor="ribHolder">Titulaire du compte</label>
              <input
                id="ribHolder"
                value={ribHolder}
                onChange={(event) => setRibHolder(event.target.value)}
                placeholder="Camille Moreau"
                autoComplete="name"
                maxLength={80}
              />
              <span className="field-hint">
                Le nom inscrit sur votre compte bancaire (vous, en général). Utile seulement si vous indiquez un IBAN.
              </span>
            </div>
            <div className="field">
              <label htmlFor="ribIban">IBAN (facultatif)</label>
              <input
                id="ribIban"
                value={ribIban}
                onChange={(event) => setRibIban(event.target.value.toUpperCase())}
                placeholder="FR76 3000 6000 0112 3456 7890 189"
                maxLength={42}
                spellCheck={false}
                autoComplete="off"
              />
              <span className="field-hint">
                Laissez vide si vous n&apos;avez pas votre IBAN sous la main. 27 caractères pour un compte français, les
                espaces ne sont pas obligatoires.
              </span>
            </div>
            <div className="field">
              <label htmlFor="ribBic">BIC (facultatif)</label>
              <input
                id="ribBic"
                value={ribBic}
                onChange={(event) => setRibBic(event.target.value.toUpperCase())}
                placeholder="BNPAFRPP"
                maxLength={14}
                spellCheck={false}
                autoComplete="off"
              />
              <span className="field-hint">
                8 ou 11 caractères. Facultatif pour un virement vers un compte en France.
              </span>
            </div>
          </div>
        ) : null}

        {step === 6 ? (
          <div className="onboarding-fields">
            <div className="recap">
              <div className="recap-block">
                <div className="recap-head">
                  <span className="recap-icon">
                    <FileText size={17} />
                  </span>
                  <strong>CV</strong>
                  <button type="button" onClick={() => goToStep(1)}>
                    Modifier
                  </button>
                </div>
                <p>
                  {diplomas.trim() || "Diplôme non renseigné"} · {experienceYears || "0"} an
                  {Number(experienceYears) > 1 ? "s" : ""} d&apos;expérience
                </p>
                <p className="recap-muted">
                  {cvSummary.length > 190 ? `${cvSummary.slice(0, 190)}…` : cvSummary}
                </p>
                {cvFile ? (
                  <p className="recap-file">
                    <FileText size={14} />
                    {cvFile.name}
                  </p>
                ) : (
                  <p className="recap-muted">Sans CV PDF joint</p>
                )}
                {photoDataUrl ? (
                  <p className="recap-file">Photo de profil ajoutée</p>
                ) : (
                  <p className="recap-muted">Photo de profil manquante (obligatoire)</p>
                )}
              </div>

              <div className="recap-block">
                <div className="recap-head">
                  <span className="recap-icon">
                    <CalendarIcon size={17} />
                  </span>
                  <strong>Emploi du temps</strong>
                  <button type="button" onClick={() => goToStep(2)}>
                    Modifier
                  </button>
                </div>
                <div className="recap-chips">
                  {activeDays.length === 0 ? (
                    <span className="recap-muted">Aucun créneau</span>
                  ) : (
                    activeDays.map((day) => (
                      <span className="recap-chip" key={day.value}>
                        <strong>{day.short}</strong>
                        {(schedule[day.value] ?? []).map(formatHourLabel).join(" · ")}
                      </span>
                    ))
                  )}
                </div>
              </div>

              <div className="recap-block">
                <div className="recap-head">
                  <span className="recap-icon">
                    <GraduationCap size={17} />
                  </span>
                  <strong>Professions</strong>
                  <button type="button" onClick={() => goToStep(3)}>
                    Modifier
                  </button>
                </div>
                <p>
                  {subject.trim() || "Matière non renseignée"} · {levels.length > 0 ? levels.join(", ") : "Niveaux non renseignés"}
                </p>
                <p className="recap-muted">
                  {modes.length > 0 ? modes.join(" · ") : "Formats non renseignés"} · {neighborhood.trim() || "Secteur non renseigné"}
                </p>
              </div>

              <div className="recap-block">
                <div className="recap-head">
                  <span className="recap-icon">
                    <Mail size={17} />
                  </span>
                  <strong>Adresse email</strong>
                  <button type="button" onClick={() => goToStep(4)}>
                    Modifier
                  </button>
                </div>
                <p>{email.trim() || "Email non renseigné"}</p>
                <p className="recap-muted">
                  {firstName.trim()} {lastName.trim()}
                </p>
              </div>

              <div className="recap-block">
                <div className="recap-head">
                  <span className="recap-icon">
                    <CreditCard size={17} />
                  </span>
                  <strong>RIB</strong>
                  <button type="button" onClick={() => goToStep(5)}>
                    Modifier
                  </button>
                </div>
                {ribIban.trim() ? (
                  <>
                    <p>{ribHolder.trim() || "Titulaire non renseigné"}</p>
                    <p className="recap-muted">
                      {`IBAN ${formatIban(ribIban)}`}
                      {ribBic.trim() ? ` · BIC ${ribBic.replace(/\s+/g, "").toUpperCase()}` : ""}
                    </p>
                  </>
                ) : (
                  <p className="recap-muted">RIB non renseigné (facultatif) — ajoutable plus tard dans votre espace prof.</p>
                )}
              </div>
            </div>

            <label className={`notif-activate${notificationsEnabled ? " is-on" : ""}`}>
              <input
                type="checkbox"
                checked={notificationsEnabled}
                onChange={(event) => {
                  setNotificationsEnabled(event.target.checked);
                  setError(null);
                }}
              />
              <span className="notif-activate-icon">
                <Bell size={20} />
              </span>
              <span className="notif-activate-text">
                <strong>Recevoir une notification à chaque nouveau client</strong>
                <small>
                  Un badge s&apos;affiche dans votre espace prof dès qu&apos;un parent réserve et paie un cours avec vous.
                </small>
              </span>
              <span className={`switch${notificationsEnabled ? " is-on" : ""}`} aria-hidden="true">
                <span className="switch-thumb" />
              </span>
            </label>
            {!notificationsEnabled ? (
              <p className="onboarding-note">Activez les notifications pour pouvoir terminer votre inscription.</p>
            ) : null}
          </div>
        ) : null}

        {error ? (
          <p className="form-error onboarding-error" role="alert">
            {error}
          </p>
        ) : null}

        <div className="onboarding-actions">
          {step > 1 ? (
            <button type="button" className="btn btn-ghost btn-lg" onClick={() => goToStep(step - 1)}>
              Retour
            </button>
          ) : (
            <span />
          )}
          {step < 6 ? (
            <button type="submit" className="btn btn-primary btn-lg">
              Continuer
              <ArrowRight size={18} />
            </button>
          ) : (
            <button type="submit" className="btn btn-primary btn-lg" disabled={!notificationsEnabled || submitting}>
              <Bell size={18} />
              {submitting ? "Envoi de votre fiche…" : "Activer mes notifications et envoyer ma fiche"}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
