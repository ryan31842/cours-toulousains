import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import AdminOverview from "@/components/AdminOverview";
import AdminPayments from "@/components/AdminPayments";
import AdminSiteEditor from "@/components/AdminSiteEditor";
import AdminTeacherActions from "@/components/AdminTeacherActions";
import AdminVisits from "@/components/AdminVisits";
import TeacherImage from "@/components/TeacherImage";
import { ArrowUpRight, FileText, GraduationCap, Mail, UserRound } from "@/components/Icons";
import { isAdminAuthenticated } from "@/lib/admin";
import { getAdminBookings, getAdminPayments } from "@/lib/bookings";
import { getSiteContent } from "@/lib/content";
import { isEmailEnabled } from "@/lib/emails";
import { listTeacherAccountsForAdmin, parseScheduleJson, rowToTeacher } from "@/lib/enseignants";
import { isStripeEnabled } from "@/lib/payments";
import { formatIban } from "@/lib/rib";
import { getSiteOrigin } from "@/lib/seo";
import { formatHourLabel, weekDayLabel } from "@/lib/teacherOptions";
import { getVisitDetails, getVisitStats } from "@/lib/visits";

export const metadata: Metadata = {
  title: "Administration",
  description:
    "Valider les professeurs, suivre les paiements et les visites, modifier les textes et ajouter des éléments sur le site Cours Toulousains.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

type AdminPageProps = {
  searchParams?: Promise<{ onglet?: string | string[]; jours?: string | string[] }>;
};

export default async function AdminPage({ searchParams }: AdminPageProps) {
  if (!(await isAdminAuthenticated())) redirect("/admin/connexion");

  const params = searchParams ? await searchParams : {};
  const requestedTab = Array.isArray(params.onglet) ? params.onglet[0] : params.onglet;
  const tab =
    requestedTab === "professeurs"
      ? "professeurs"
      : requestedTab === "site"
        ? "site"
        : requestedTab === "visites"
          ? "visites"
          : requestedTab === "paiements"
            ? "paiements"
            : "apercu";
  const requestedDays = Array.isArray(params.jours) ? params.jours[0] : params.jours;
  const visitDays = requestedDays === "7" ? 7 : requestedDays === "30" ? 30 : 14;

  const [accounts, siteContent, visitsData, paymentsData, overviewData] = await Promise.all([
    listTeacherAccountsForAdmin(),
    tab === "site" ? getSiteContent() : Promise.resolve(null),
    tab === "visites"
      ? Promise.all([getVisitStats(30), getVisitDetails(visitDays)]).then(([stats, details]) => ({ stats, details }))
      : Promise.resolve(null),
    tab === "paiements" ? getAdminPayments() : Promise.resolve(null),
    tab === "apercu"
      ? Promise.all([getAdminBookings(), getAdminPayments(), getVisitStats(30), getSiteOrigin()]).then(
          ([bookings, payments, visits, siteUrl]) => ({ bookings, paymentsSummary: payments.summary, visits, siteUrl }),
        )
      : Promise.resolve(null),
  ]);
  const pendingCount = accounts.filter((account) => !account.approved).length;
  const approvedCount = accounts.length - pendingCount;

  return (
    <div className="admin-page">
      <div className="container admin-container">
        <header className="admin-head">
          <div className="admin-head-copy">
            <p className="eyebrow">Administration</p>
            <h1>
              Gérer le <em>site.</em>
            </h1>
            <p className="admin-lead">
              Validez les professeurs, suivez les paiements et les visiteurs, modifiez les textes de
              l&apos;interface ou ajoutez des éléments.
            </p>
          </div>
          <form action="/api/admin/deconnexion" method="post">
            <button type="submit" className="btn btn-ghost btn-sm">
              Se déconnecter
            </button>
          </form>
        </header>

        <nav className="admin-tabs" aria-label="Onglets de l'administration">
          <Link
            href="/admin"
            className={`admin-tab${tab === "apercu" ? " is-active" : ""}`}
            aria-current={tab === "apercu" ? "page" : undefined}
          >
            Aperçu
          </Link>
          <Link
            href="/admin?onglet=professeurs"
            className={`admin-tab${tab === "professeurs" ? " is-active" : ""}`}
            aria-current={tab === "professeurs" ? "page" : undefined}
          >
            Professeurs
            {pendingCount > 0 ? <span className="admin-tab-count">{pendingCount}</span> : null}
          </Link>
          <Link
            href="/admin?onglet=paiements"
            className={`admin-tab${tab === "paiements" ? " is-active" : ""}`}
            aria-current={tab === "paiements" ? "page" : undefined}
          >
            Paiements
          </Link>
          <Link href="/admin?onglet=site" className={`admin-tab${tab === "site" ? " is-active" : ""}`} aria-current={tab === "site" ? "page" : undefined}>
            Site
          </Link>
          <Link
            href="/admin?onglet=visites"
            className={`admin-tab${tab === "visites" ? " is-active" : ""}`}
            aria-current={tab === "visites" ? "page" : undefined}
          >
            Visites
          </Link>
        </nav>

        {tab === "apercu" && overviewData ? (
          <AdminOverview
            teacherCounts={{ pending: pendingCount, approved: approvedCount, total: accounts.length }}
            bookings={overviewData.bookings}
            paymentsSummary={overviewData.paymentsSummary}
            visits={overviewData.visits}
            services={{ stripe: isStripeEnabled(), emails: isEmailEnabled(), siteUrl: overviewData.siteUrl }}
          />
        ) : tab === "professeurs" ? (
          <>
            <div className="admin-stats" aria-label="Résumé des professeurs">
              <div className="admin-stat">
                <span>En attente</span>
                <strong>{pendingCount}</strong>
              </div>
              <div className="admin-stat">
                <span>Validés</span>
                <strong>{approvedCount}</strong>
              </div>
              <div className="admin-stat">
                <span>Total</span>
                <strong>{accounts.length}</strong>
              </div>
            </div>

            {accounts.length === 0 ? (
              <div className="admin-empty">
                <span className="admin-empty-icon">
                  <UserRound size={30} />
                </span>
                <h2>Aucun professeur inscrit pour le moment.</h2>
                <p>
                  Les nouvelles inscriptions de professeurs apparaîtront ici. Vous pourrez alors vérifier leur fiche, la
                  valider ou la supprimer.
                </p>
              </div>
            ) : (
              <div className="admin-list">
                {accounts.map((account) => {
                  const teacher = rowToTeacher(account);
                  const fullName = `${teacher.firstName} ${teacher.lastName}`;
                  const schedule = parseScheduleJson(account.schedule_json);
                  const scheduleLabel =
                    schedule.length > 0
                      ? schedule
                          .map((day) => `${weekDayLabel(day.day)} ${day.times.map(formatHourLabel).join(", ")}`)
                          .join(" · ")
                      : "—";

                  return (
                    <article
                      key={account.id}
                      className={`admin-card${account.approved ? " is-approved" : " is-pending"}`}
                    >
                      <div className="admin-card-top">
                        <span className="admin-card-photo">
                          <TeacherImage teacher={teacher} alt={`Portrait de ${fullName}`} sizes="112px" />
                        </span>
                        <div className="admin-card-title">
                          <span className={`admin-status${account.approved ? " is-approved" : " is-pending"}`}>
                            {account.approved ? "Validé · visible par les parents" : "En attente de validation"}
                          </span>
                          <h2>
                            {teacher.firstName} <em>{teacher.lastName}</em>
                          </h2>
                          <p className="admin-subject">
                            <GraduationCap size={15} />
                            {account.subject} · {teacher.levels.join(" · ")}
                          </p>
                          <p className="admin-email">
                            <Mail size={14} />
                            {account.email}
                          </p>
                        </div>
                        <AdminTeacherActions id={account.id} approved={Boolean(account.approved)} name={fullName} />
                      </div>

                      <p className="admin-bio">{account.cv_summary}</p>

                      <dl className="admin-facts">
                        <div>
                          <dt>Quartiers</dt>
                          <dd>{teacher.districts.join(", ")}</dd>
                        </div>
                        <div>
                          <dt>Formats</dt>
                          <dd>{teacher.modes.join(" · ")}</dd>
                        </div>
                        <div>
                          <dt>Diplôme</dt>
                          <dd>{account.diplomas}</dd>
                        </div>
                        <div>
                          <dt>Expérience</dt>
                          <dd>
                            {account.experience_years} an{account.experience_years > 1 ? "s" : ""} d&apos;enseignement
                          </dd>
                        </div>
                        <div>
                          <dt>Emploi du temps</dt>
                          <dd>{scheduleLabel}</dd>
                        </div>
                        <div>
                          <dt>RIB</dt>
                          <dd className="admin-rib-value">
                            {account.rib_iban ? (
                              <>
                                <strong>{account.rib_holder || fullName}</strong>
                                <br />
                                <code>{formatIban(account.rib_iban)}</code>
                                {account.rib_bic ? (
                                  <>
                                    <br />
                                    BIC {account.rib_bic}
                                  </>
                                ) : null}
                              </>
                            ) : (
                              "Aucun RIB"
                            )}
                          </dd>
                        </div>
                      </dl>

                      <div className="admin-card-foot">
                        {account.has_cv ? (
                          <a
                            href={`/api/admin/enseignants/${account.id}/cv`}
                            className="admin-file-link"
                            target="_blank"
                            rel="noreferrer"
                          >
                            <FileText size={15} />
                            Télécharger le CV PDF{account.cv_name ? ` (${account.cv_name})` : ""}
                          </a>
                        ) : (
                          <span className="admin-no-cv">Aucun CV PDF joint</span>
                        )}
                        {account.approved ? (
                          <Link href={`/professeurs/${account.slug}`} className="admin-public-link" target="_blank">
                            Voir la fiche publique
                            <ArrowUpRight size={15} />
                          </Link>
                        ) : (
                          <span className="admin-pending-note">Fiche masquée aux parents jusqu&apos;à validation</span>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        ) : tab === "paiements" && paymentsData ? (
          <AdminPayments payments={paymentsData.payments} summary={paymentsData.summary} />
        ) : tab === "site" && siteContent ? (
          <AdminSiteEditor initialTexts={siteContent.texts} initialBlocks={siteContent.blocks} />
        ) : visitsData ? (
          <AdminVisits stats={visitsData.stats} days={visitDays} details={visitsData.details} />
        ) : null}
      </div>
    </div>
  );
}
