import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import AdminTeacherActions from "@/components/AdminTeacherActions";
import TeacherImage from "@/components/TeacherImage";
import { ArrowUpRight, FileText, GraduationCap, Mail, UserRound } from "@/components/Icons";
import { isAdminAuthenticated } from "@/lib/admin";
import { listTeacherAccountsForAdmin, parseScheduleJson, rowToTeacher } from "@/lib/enseignants";
import { formatHourLabel, weekDayLabel } from "@/lib/teacherOptions";

export const metadata: Metadata = {
  title: "Administration",
  description: "Valider ou supprimer les fiches professeurs de Cours Toulousains.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  if (!(await isAdminAuthenticated())) redirect("/admin/connexion");

  const accounts = await listTeacherAccountsForAdmin();
  const pendingCount = accounts.filter((account) => !account.approved).length;
  const approvedCount = accounts.length - pendingCount;

  return (
    <div className="admin-page">
      <div className="container admin-container">
        <header className="admin-head">
          <div className="admin-head-copy">
            <p className="eyebrow">Administration</p>
            <h1>
              Valider les <em>professeurs.</em>
            </h1>
            <p className="admin-lead">
              Un professeur n&apos;apparaît dans la liste des parents qu&apos;après validation. Vous pouvez retirer une
              validation ou supprimer une fiche à tout moment.
            </p>
          </div>
          <form action="/api/admin/deconnexion" method="post">
            <button type="submit" className="btn btn-ghost btn-sm">
              Se déconnecter
            </button>
          </form>
        </header>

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
      </div>
    </div>
  );
}
