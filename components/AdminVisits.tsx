import Link from "next/link";
import type { VisitDay } from "@/lib/visits";

type AdminVisitsProps = { stats: VisitDay[]; days: number };

const PERIODS = [7, 14, 30];

function sumDays(days: VisitDay[]) {
  return days.reduce(
    (total, day) => ({ visitors: total.visitors + day.visitors, views: total.views + day.views }),
    { visitors: 0, views: 0 },
  );
}

function Chart({ data }: { data: VisitDay[] }) {
  const rawMax = Math.max(4, ...data.map((day) => Math.max(day.views, day.visitors)));
  const step = Math.max(1, Math.ceil(rawMax / 4));
  const max = step * 4;
  const ticks = [0, 1, 2, 3, 4].map((index) => index * step);
  const labelStep = data.length <= 8 ? 1 : data.length <= 16 ? 2 : 5;
  const lastIndex = data.length - 1;
  const isLabeled = (index: number) => (lastIndex - index) % labelStep === 0;
  const isSparse = (index: number) => ((lastIndex - index) / labelStep) % 2 === 1;

  return (
    <div
      className="admin-visit-plot"
      role="img"
      aria-label="Graphique du nombre de visiteurs uniques et de pages vues par jour"
    >
      <div className="admin-visit-yaxis" aria-hidden="true">
        {ticks.map((tick) => (
          <span key={tick} style={{ bottom: `${(tick / max) * 100}%` }}>
            {tick}
          </span>
        ))}
      </div>

      <div className="admin-visit-bars-area">
        <div className="admin-visit-grid-lines" aria-hidden="true">
          {ticks.map((tick) => (
            <i key={tick} style={{ bottom: `${(tick / max) * 100}%` }} />
          ))}
        </div>
        <div className="admin-visit-days">
          {data.map((day) => (
            <div className="admin-visit-day" key={day.day}>
              <div
                className="admin-visit-bar-pair"
                title={`${day.label} : ${day.visitors} visiteur${day.visitors > 1 ? "s" : ""} unique${day.visitors > 1 ? "s" : ""}, ${day.views} page${day.views > 1 ? "s" : ""} vue${day.views > 1 ? "s" : ""}`}
              >
                <span
                  className="admin-visit-bar is-visitors"
                  style={{ height: `${(day.visitors / max) * 100}%` }}
                />
                <span className="admin-visit-bar is-views" style={{ height: `${(day.views / max) * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="admin-visit-xaxis" aria-hidden="true">
        {data.map((day, index) => {
          const classes = [isLabeled(index) ? "" : "is-empty", isSparse(index) ? "is-sparse" : ""]
            .filter(Boolean)
            .join(" ");
          return (
            <span key={day.day} className={classes || undefined}>
              {isLabeled(index) ? day.label : ""}
            </span>
          );
        })}
      </div>
    </div>
  );
}

export default function AdminVisits({ stats, days }: AdminVisitsProps) {
  const period = Math.min(days, stats.length);
  const chartDays = stats.slice(-period);
  const today = stats[stats.length - 1] ?? { day: "", label: "", visitors: 0, views: 0 };
  const week = sumDays(stats.slice(-7));
  const month = sumDays(stats);
  const chartTotal = sumDays(chartDays);

  return (
    <div className="admin-visits">
      <div className="admin-stats admin-visit-stats" aria-label="Résumé des visites">
        <div className="admin-stat">
          <span>Aujourd&apos;hui</span>
          <strong>{today.visitors}</strong>
          <small>
            {today.views} page{today.views > 1 ? "s" : ""} vue{today.views > 1 ? "s" : ""}
          </small>
        </div>
        <div className="admin-stat">
          <span>7 derniers jours</span>
          <strong>{week.visitors}</strong>
          <small>
            {week.views} page{week.views > 1 ? "s" : ""} vue{week.views > 1 ? "s" : ""}
          </small>
        </div>
        <div className="admin-stat">
          <span>30 derniers jours</span>
          <strong>{month.visitors}</strong>
          <small>
            {month.views} page{month.views > 1 ? "s" : ""} vue{month.views > 1 ? "s" : ""}
          </small>
        </div>
      </div>

      <section className="admin-site-group admin-visits-chart-card">
        <div className="admin-visits-head">
          <div>
            <h2>Nombre de visiteurs</h2>
            <p className="admin-site-group-lead">
              Personnes différentes venues sur le site chaque jour. Un même visiteur compte une fois par jour. Aucune
              donnée personnelle n&apos;est enregistrée.
            </p>
          </div>
          <div className="admin-visit-periods" role="group" aria-label="Période affichée">
            {PERIODS.map((value) => (
              <Link
                key={value}
                href={`/admin?onglet=visites&jours=${value}`}
                className={`admin-visit-period${value === days ? " is-active" : ""}`}
                aria-current={value === days ? "page" : undefined}
              >
                {value} jours
              </Link>
            ))}
          </div>
        </div>

        <div className="admin-visits-legend">
          <span>
            <i className="admin-visit-dot is-visitors" /> Visiteurs uniques
          </span>
          <span>
            <i className="admin-visit-dot is-views" /> Pages vues
          </span>
        </div>

        {chartTotal.views === 0 ? (
          <p className="admin-visit-empty">
            Aucune visite enregistrée sur cette période. Le compteur démarre dès maintenant : les premières visites
            apparaîtront ici.
          </p>
        ) : null}

        <Chart data={chartDays} />

        <details className="admin-visits-details">
          <summary>Voir les chiffres par jour</summary>
          <div className="admin-visit-table-wrap">
            <table className="admin-visit-table">
              <thead>
                <tr>
                  <th scope="col">Jour</th>
                  <th scope="col">Visiteurs</th>
                  <th scope="col">Pages vues</th>
                </tr>
              </thead>
              <tbody>
                {[...chartDays].reverse().map((day) => (
                  <tr key={day.day}>
                    <td>{day.label}</td>
                    <td>{day.visitors}</td>
                    <td>{day.views}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </section>
    </div>
  );
}
