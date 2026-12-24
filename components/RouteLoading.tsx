export default function RouteLoading() {
  return (
    <div className="route-loading" role="status" aria-label="Chargement en cours">
      <div className="route-loading-inner" aria-hidden="true">
        <span className="route-loading-line is-title" />
        <span className="route-loading-line" />
        <span className="route-loading-line is-short" />
        <div className="route-loading-cards">
          <span className="route-loading-card" />
          <span className="route-loading-card" />
          <span className="route-loading-card" />
        </div>
      </div>
    </div>
  );
}
