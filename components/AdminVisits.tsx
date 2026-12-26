import Link from "next/link";
import type { VisitDay, VisitDetails } from "@/lib/visits";

type AdminVisitsProps = { stats: VisitDay[]; days: number; details: VisitDetails };

const PERIODS = [7, 14, 30];

const VISIT_DATE_FORMAT = new Intl.DateTimeFormat("fr-FR", {
  timeZone: "Europe/Paris",
  day: "2-digit",
  month: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

const KIND_LABELS: Record<string, string> = {
  search: "Moteur de recherche",
  ia: "IA",
  site: "Site externe",
  campaign: "Campagne",
  direct: "Accès direct",
};

/** Texte complet et explicite : type de provenance puis nom (ex. « Moteur de recherche : Google »). */
function sourceDetail(source: string, kind: string): string {
  const key = kindKey(kind);
  if (key === "campaign") return source.startsWith("Campagne") ? source : `Campagne : ${source}`;
  if (key === "direct") return source === "Accès direct" ? source : `Accès direct : ${source}`;
  const label = KIND_LABELS[key];
  return source === label ? source : `${label} : ${source}`;
}

let regionNames: Intl.DisplayNames | null = null;
try {
  regionNames = new Intl.DisplayNames(["fr"], { type: "region" });
} catch {
  regionNames = null;
}

function kindKey(kind: string): string {
  return kind in KIND_LABELS ? kind : "direct";
}

function formatVisitDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return VISIT_DATE_FORMAT.format(date);
}

function formatLocation(city: string | null, country: string | null): string {
  const parts: string[] = [];
  if (city) parts.push(city);
  if (country) {
    let label = country;
    try {
      label = regionNames?.of(country) ?? country;
    } catch {
      label = country;
    }
    parts.push(label);
  }
  return parts.join(", ") || "—";
}

function formatDevice(
  device: string | null,
  os: string | null,
  model: string | null,
  browser: string | null,
  screen: string | null,
): string {
  const system = [os, model && os && !os.includes(model) ? `(${model})` : model].filter(Boolean).join(" ");
  const parts = [device, system, browser].filter(Boolean);
  const text = parts.join(" · ") || "—";
  return screen ? `${text} · écran ${screen.replace("x", "×")}` : text;
}

function sumDays(days: VisitDay[]) {
  return days.reduce(
    (total, day) => ({ visitors: total.visitors + day.visitors, views: total.views + day.views }),
    { visitors: 0, views: 0 },
  );
}

type CountItem = { label: string; views: number };

function InfoList({ items, empty }: { items: CountItem[]; empty: string }) {
  if (items.length === 0) return <p className="admin-visit-empty">{empty}</p>;
  const max = Math.max(1, ...items.map((item) => item.views));
  return (
    <ul className="admin-source-list">
      {items.map((item) => (
        <li key={item.label} className="admin-source-row">
          <span className="admin-source-name">
            <span>{item.label}</span>
          </span>
          <span className="admin-source-bar" aria-hidden="true">
            <i
              className="is-direct"
              style={{ width: `${Math.max(4, Math.round((item.views / max) * 100))}%` }}
            />
          </span>
          <strong>{item.views}</strong>
        </li>
      ))}
    </ul>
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

export default function AdminVisits({ stats, days, details }: AdminVisitsProps) {
  const period = Math.min(days, stats.length);
  const chartDays = stats.slice(-period);
  const today = stats[stats.length - 1] ?? { day: "", label: "", visitors: 0, views: 0 };
  const week = sumDays(stats.slice(-7));
  const month = sumDays(stats);
  const chartTotal = sumDays(chartDays);
  const maxSourceViews = Math.max(1, ...details.sources.map((item) => item.views));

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
              Personnes différentes venues sur le site chaque jour. Un même visiteur compte une fois par jour grâce à
              un identifiant aléatoire gardé dans son navigateur. Le détail des visites est plus bas.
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

      <section className="admin-site-group admin-visits-chart-card">
        <div className="admin-visits-head">
          <div>
            <h2>D&apos;où viennent les visiteurs</h2>
            <p className="admin-site-group-lead">
              Moteur de recherche, assistant IA, site externe ou accès direct, sur les {days} derniers jours (pages
              vues).
            </p>
          </div>
        </div>

        {details.sources.length === 0 ? (
          <p className="admin-visit-empty">Aucune visite détaillée enregistrée sur cette période.</p>
        ) : (
          <ul className="admin-source-list">
            {details.sources.map((item) => {
              const kind = kindKey(item.kind);
              return (
                <li key={`${item.kind}-${item.source}`} className="admin-source-row">
                  <span className="admin-source-name">
                    <i className={`admin-source-dot is-${kind}`} aria-hidden="true" />
                    <span>{item.source}</span>
                    {kind === "search" || kind === "ia" || kind === "site" ? (
                      <small>{KIND_LABELS[kind]}</small>
                    ) : null}
                  </span>
                  <span className="admin-source-bar" aria-hidden="true">
                    <i
                      className={`is-${kind}`}
                      style={{ width: `${Math.max(4, Math.round((item.views / maxSourceViews) * 100))}%` }}
                    />
                  </span>
                  <strong>{item.views}</strong>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <div className="admin-info-grid">
        <section className="admin-site-group admin-visits-chart-card">
          <div className="admin-visits-head">
            <div>
              <h2>Pages les plus vues</h2>
              <p className="admin-site-group-lead">
                Les pages consultées sur les {days} derniers jours, de la plus vue à la moins vue (pages vues).
              </p>
            </div>
          </div>
          <InfoList
            items={details.pages}
            empty="Aucune visite détaillée enregistrée sur cette période."
          />
        </section>

        <section className="admin-site-group admin-visits-chart-card">
          <div className="admin-visits-head">
            <div>
              <h2>Villes des visiteurs</h2>
              <p className="admin-site-group-lead">
                Ville et pays estimés par Vercel à partir de l&apos;adresse IP, sur les {days} derniers jours (pages
                vues).
              </p>
            </div>
          </div>
          <InfoList
            items={details.locations.map((item) => {
              const label = formatLocation(item.city, item.country);
              return { label: label === "—" ? "Ville inconnue" : label, views: item.views };
            })}
            empty="Aucune ville enregistrée sur cette période."
          />
        </section>

        <section className="admin-site-group admin-visits-chart-card">
          <div className="admin-visits-head">
            <div>
              <h2>Appareils et systèmes</h2>
              <p className="admin-site-group-lead">
                Mobile, tablette ou ordinateur, avec le système et la version quand le navigateur les donne (macOS,
                Windows 11, Android…), sur les {days} derniers jours (pages vues).
              </p>
            </div>
          </div>
          <InfoList
            items={details.devices}
            empty="Aucun appareil enregistré sur cette période."
          />
        </section>

        <section className="admin-site-group admin-visits-chart-card">
          <div className="admin-visits-head">
            <div>
              <h2>Modèles précis</h2>
              <p className="admin-site-group-lead">
                Modèle exact de l&apos;appareil quand le navigateur le transmet (surtout Chrome et Edge sur Android :
                Pixel 7, Galaxy S23…). Sur iPhone, Mac ou PC, le navigateur ne donne pas le modèle : « Non
                communiqué ». Sur les {days} derniers jours (pages vues).
              </p>
            </div>
          </div>
          <InfoList items={details.models} empty="Aucun modèle enregistré sur cette période." />
        </section>

        <section className="admin-site-group admin-visits-chart-card">
          <div className="admin-visits-head">
            <div>
              <h2>Navigateurs</h2>
              <p className="admin-site-group-lead">
                Navigateur utilisé par les visiteurs (Chrome, Firefox, Safari…), sur les {days} derniers jours (pages
                vues).
              </p>
            </div>
          </div>
          <InfoList
            items={details.browsers}
            empty="Aucun navigateur enregistré sur cette période."
          />
        </section>

        <section className="admin-site-group admin-visits-chart-card">
          <div className="admin-visits-head">
            <div>
              <h2>Écrans des visiteurs</h2>
              <p className="admin-site-group-lead">
                Taille de l&apos;écran en pixels, envoyée par le navigateur, sur les {days} derniers jours (pages vues).
                Elle donne un indice sur le modèle (un MacBook Pro 14 pouces affiche par exemple 1512 × 982).
              </p>
            </div>
          </div>
          <InfoList
            items={details.screens.map((item) => ({
              label: item.label === "Inconnu" ? item.label : item.label.replace("x", " × "),
              views: item.views,
            }))}
            empty="Aucun écran enregistré sur cette période."
          />
        </section>
      </div>

      <section className="admin-site-group admin-visits-chart-card">
        <div className="admin-visits-head">
          <div>
            <h2>Dernières visites</h2>
            <p className="admin-site-group-lead">
              Chaque page vue sur la période, de la plus récente à la plus ancienne : moteur de recherche, IA (ChatGPT,
              Gemini…), site d&apos;origine ou accès direct, adresse IP, ville estimée par Vercel et appareil.
            </p>
          </div>
        </div>

        {details.visits.length === 0 ? (
          <p className="admin-visit-empty">
            Aucune visite détaillée enregistrée sur cette période. Le moteur de recherche, l&apos;adresse IP et la
            ville apparaissent ici dès la prochaine visite.
          </p>
        ) : (
          <div className="admin-log-wrap">
            <table className="admin-log-table">
              <thead>
                <tr>
                  <th scope="col">Date</th>
                  <th scope="col">Moteur, IA ou provenance</th>
                  <th scope="col">Adresse IP</th>
                  <th scope="col">Ville</th>
                  <th scope="col">Page</th>
                  <th scope="col">Appareil et système</th>
                </tr>
              </thead>
              <tbody>
                {details.visits.map((visit) => {
                  const kind = kindKey(visit.sourceKind);
                  return (
                    <tr key={visit.id}>
                      <td data-label="Date">{formatVisitDate(visit.createdAt)}</td>
                      <td data-label="Moteur, IA ou provenance">
                        <span className={`admin-visit-badge is-${kind}`}>
                          {sourceDetail(visit.source, visit.sourceKind)}
                        </span>
                      </td>
                      <td data-label="Adresse IP">
                        <code className="admin-log-ip">{visit.ip ?? "—"}</code>
                      </td>
                      <td data-label="Ville">{formatLocation(visit.city, visit.country)}</td>
                      <td data-label="Page" className="admin-log-path">
                        {visit.path}
                      </td>
                      <td data-label="Appareil et système">
                        {formatDevice(visit.device, visit.os, visit.model, visit.browser, visit.screen)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
