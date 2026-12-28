import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { MarkAllReadButton, NotificationToggle } from "@/components/NotificationControls";
import ProfRibForm from "@/components/ProfRibForm";
import TeacherImage from "@/components/TeacherImage";
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  CalendarIcon,
  Check,
  ClockIcon,
  CreditCard,
  FileText,
  Mail,
} from "@/components/Icons";
import { getCurrentUser } from "@/lib/auth";
import { CONTACT_EMAIL, TEACHER_PAY_LABEL } from "@/lib/constants";
import {
  getNotificationsForTeacher,
  getTeacherAccountByUserId,
  parseScheduleJson,
  rowToTeacher,
} from "@/lib/enseignants";
import { formatIban } from "@/lib/rib";
import { formatHourLabel, weekDayLabel } from "@/lib/teacherOptions";
import { PARIS_TZ } from "@/lib/time";

export const metadata: Metadata = {
  title: "Espace prof",
  description: "Votre espace professeur : notifications de nouveaux clients, CV, emploi du temps et fiche publique.",
  robots: { index: false, follow: false },
};

function formatNotificationDate(iso: string): string {
  return new Intl.DateTimeFormat("fr-FR", {
    timeZone: PARIS_TZ,
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

export default async function ProfSpacePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const user = await getCurrentUser();
  if (!user) redirect("/prof/connexion");
  if (user.role !== "teacher") redirect("/prof/connexion?parent=1");

  const account = await getTeacherAccountByUserId(user.id);
  if (!account) redirect("/prof");

  const approved = Boolean(account.approved);
  const teacher = rowToTeacher(account);
  const notifications = await getNotificationsForTeacher(account.id);
  const unread = notifications.filter((notification) => !notification.read_at).length;
  const schedule = parseScheduleJson(account.schedule_json);
  const welcome = params.bienvenue === "1";
  const experienceLabel = `${account.experience_years} an${account.experience_years > 1 ? "s" : ""} d'expérience`;
  const fullName = `${account.first_name} ${account.last_name}`;
  const ribIban = account.rib_iban ?? "";
  const hasRib = ribIban.trim().length > 0;

  return (
    <div className="prof-space">
      <section className="prof-space-hero">
        <div className="container prof-space-container">
          <div className="prof-space-hero-grid">
            <div>
              <p className="eyebrow eyebrow-light">Espace prof</p>
              <h1>
                Bonjour {account.first_name}, <em>vos élèves arrivent.</em>
              </h1>
              <p className="prof-space-lead">
                {approved
                  ? "Votre fiche est en ligne. Suivez ici chaque nouvelle réservation et gardez un œil sur vos notifications."
                  : "Votre fiche est enregistrée. Elle attend la validation de l'administration avant d'être visible par les parents."}
              </p>
              <div className="prof-hero-actions">
                {approved ? (
                  <Link href={`/professeurs/${account.slug}`} className="btn btn-light">
                    Voir ma fiche publique
                    <ArrowUpRight size={17} />
                  </Link>
                ) : null}
                <a href="#notifications" className="btn btn-outline-light">
                  <Bell size={17} />
                  {unread > 0 ? `${unread} notification${unread > 1 ? "s" : ""} non lue${unread > 1 ? "s" : ""}` : "Mes notifications"}
                </a>
              </div>
            </div>

            <div className="prof-hero-status-card">
              <div className="prof-hero-status-top">
                <span className={`prof-status-dot${account.notifications_enabled ? " is-on" : ""}`} />
                <span>{account.notifications_enabled ? "Notifications activées" : "Notifications désactivées"}</span>
                <Bell size={18} />
              </div>
              <strong>
                {unread > 0
                  ? `${unread} nouveau${unread > 1 ? "x" : ""} client${unread > 1 ? "s" : ""}`
                  : "Aucun nouveau client"}
              </strong>
              <small>
                {account.notifications_enabled
                  ? "Vous serez prévenu(e) ici dès qu'un parent réserve et paie un cours."
                  : "Activez vos notifications pour être prévenu(e) des nouvelles réservations."}
              </small>
            </div>
          </div>
        </div>
      </section>

      <div className="container prof-space-container prof-space-body">
        {welcome ? (
          <div className="alert-success" role="status">
            <Check size={19} />
            <span>
              {approved
                ? `Bienvenue ${account.first_name} ! Votre fiche prof est en ligne et vos notifications sont activées. Elle apparaît maintenant dans la liste des professeurs côté client.`
                : `Bienvenue ${account.first_name} ! Votre fiche prof est enregistrée et vos notifications sont activées. Elle sera visible par les parents dès que l'administration l'aura validée.`}
            </span>
          </div>
        ) : null}

        {!approved ? (
          <p className="notice notice-info" role="status">
            <ClockIcon size={18} />
            <span>
              Votre fiche est en attente de validation par l&apos;administration. Elle n&apos;apparaît pas encore dans
              la liste des professeurs proposée aux parents.
            </span>
          </p>
        ) : null}

        {!hasRib ? (
          <p className="notice notice-info" role="status">
            <CreditCard size={18} />
            <span>
              Ajoutez votre RIB pour recevoir vos paiements ({TEACHER_PAY_LABEL} par heure enseignée).{" "}
              <a href="#rib">Renseigner mon RIB</a>
            </span>
          </p>
        ) : null}

        <div className="prof-layout">
          <section className="prof-card prof-notif-card" id="notifications" aria-labelledby="notifs-title">
            <div className="prof-card-head">
              <div>
                <p className="eyebrow">Notifications</p>
                <h2 id="notifs-title">
                  Vos nouveaux clients {unread > 0 ? <span className="notif-count">{unread}</span> : null}
                </h2>
              </div>
              <NotificationToggle initialEnabled={Boolean(account.notifications_enabled)} />
            </div>

            {notifications.length === 0 ? (
              <div className="prof-empty">
                <span className="prof-empty-icon">
                  <Bell size={28} />
                </span>
                <h3>Aucun client pour le moment.</h3>
                <p>
                  Dès qu&apos;un parent réserve et paie un cours avec vous, la notification apparaît ici et un badge
                  s&apos;affiche dans votre en-tête.
                </p>
                {approved ? (
                  <Link href={`/professeurs/${account.slug}`} className="prof-text-link">
                    Voir ce que voient les parents
                    <ArrowRight size={16} />
                  </Link>
                ) : null}
              </div>
            ) : (
              <>
                <ul className="notif-list">
                  {notifications.map((notification) => (
                    <li key={notification.id} className={`notif-item${notification.read_at ? "" : " is-unread"}`}>
                      <span className="notif-item-icon">
                        <Bell size={18} />
                      </span>
                      <div className="notif-item-body">
                        <strong>{notification.title}</strong>
                        <p>{notification.body}</p>
                        <time dateTime={notification.created_at}>{formatNotificationDate(notification.created_at)}</time>
                      </div>
                      {!notification.read_at ? <span className="notif-unread-dot" aria-label="Notification non lue" /> : null}
                    </li>
                  ))}
                </ul>
                {unread > 0 ? (
                  <div className="notif-list-foot">
                    <MarkAllReadButton />
                  </div>
                ) : null}
              </>
            )}
          </section>

          <aside className="prof-side">
            <section className="prof-card">
              <h3>Votre fiche publique</h3>
              <div className="prof-mini-profile">
                <span className="prof-mini-avatar">
                  <TeacherImage teacher={teacher} alt="" sizes="64px" />
                </span>
                <div>
                  <strong>
                    {account.first_name} {account.last_name}
                  </strong>
                  <span>
                    {account.subject} · {teacher.levels.join(", ")}
                  </span>
                  <small>{account.neighborhood}</small>
                </div>
              </div>
              <p className="prof-mini-bio">{account.cv_summary}</p>
              <div className="prof-tags">
                {teacher.modes.map((mode) => (
                  <span key={mode}>{mode}</span>
                ))}
                <span>{account.diplomas}</span>
              </div>
              {approved ? (
                <Link href={`/professeurs/${account.slug}`} className="prof-text-link">
                  Voir ma fiche comme un parent
                  <ArrowRight size={16} />
                </Link>
              ) : (
                <p className="prof-muted">
                  Votre fiche sera visible par les parents après validation par l&apos;administration.
                </p>
              )}
            </section>

            <section className="prof-card">
              <h3>Votre rémunération</h3>
              <dl className="prof-dl">
                <div>
                  <dt>Tarif horaire</dt>
                  <dd>{TEACHER_PAY_LABEL} par heure enseignée</dd>
                </div>
              </dl>
              <p className="prof-muted">
                Vous êtes payé(e) {TEACHER_PAY_LABEL} pour chaque cours d&apos;une heure réservé et payé par un parent.
              </p>
            </section>

            <section className="prof-card prof-rib-card" id="rib">
              <h3>
                <CreditCard size={18} /> Votre RIB
              </h3>
              {hasRib ? (
                <>
                  <dl className="prof-dl">
                    <div>
                      <dt>Titulaire</dt>
                      <dd>{account.rib_holder || fullName}</dd>
                    </div>
                    <div>
                      <dt>IBAN</dt>
                      <dd className="prof-rib-value">{formatIban(ribIban)}</dd>
                    </div>
                    {account.rib_bic ? (
                      <div>
                        <dt>BIC</dt>
                        <dd>{account.rib_bic}</dd>
                      </div>
                    ) : null}
                  </dl>
                  <p className="prof-muted">
                    Votre RIB sert uniquement à vous verser {TEACHER_PAY_LABEL} par heure enseignée. Il n&apos;est
                    jamais visible par les parents.
                  </p>
                </>
              ) : (
                <p className="prof-muted">
                  Renseignez votre RIB (IBAN et BIC) pour recevoir {TEACHER_PAY_LABEL} pour chaque cours enseigné. Il
                  reste privé et n&apos;est jamais visible par les parents.
                </p>
              )}
              <ProfRibForm
                initialHolder={account.rib_holder || fullName}
                initialIban={ribIban}
                initialBic={account.rib_bic}
                hasRib={hasRib}
              />
            </section>

            <section className="prof-card">
              <h3>
                <CalendarIcon size={18} /> Votre emploi du temps
              </h3>
              <ul className="prof-schedule-list">
                {schedule.map((day) => (
                  <li key={day.day}>
                    <span>{weekDayLabel(day.day)}</span>
                    <strong>{day.times.map(formatHourLabel).join(" · ")}</strong>
                  </li>
                ))}
              </ul>
              <p className="prof-muted">Ces créneaux sont proposés aux parents sur les 14 prochains jours.</p>
            </section>

            <section className="prof-card">
              <h3>
                <FileText size={18} /> Votre CV
              </h3>
              <dl className="prof-dl">
                <div>
                  <dt>Diplôme</dt>
                  <dd>{account.diplomas}</dd>
                </div>
                <div>
                  <dt>Expérience</dt>
                  <dd>{experienceLabel}</dd>
                </div>
              </dl>
              {account.has_cv ? (
                <a href="/api/prof/cv" className="btn btn-ghost btn-sm prof-btn-left">
                  <FileText size={16} />
                  Télécharger mon CV PDF
                </a>
              ) : (
                <p className="prof-muted">CV structuré enregistré. Aucun PDF n&apos;est joint.</p>
              )}
            </section>

            <section className="prof-card">
              <h3>
                <Mail size={18} /> Vos coordonnées
              </h3>
              <p className="prof-email">{account.email}</p>
              <p className="prof-muted">
                Votre email sert d&apos;identifiant de connexion. Il n&apos;est pas affiché sur votre fiche publique.
              </p>
            </section>
          </aside>
        </div>

        <p className="account-help">
          Besoin de corriger une information de votre fiche ? Écrivez-nous à{" "}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
        </p>
      </div>
    </div>
  );
}
