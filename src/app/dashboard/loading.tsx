export default function DashboardLoading() {
  return (
    <div className="route-skeleton" aria-busy="true" aria-label="Memuat halaman dashboard">
      <div className="skeleton skeleton-banner" />
      <div className="stats-grid">
        <div className="skeleton skeleton-stat" />
        <div className="skeleton skeleton-stat" />
        <div className="skeleton skeleton-stat" />
        <div className="skeleton skeleton-stat" />
      </div>
      <div className="dashboard-grid">
        <div className="skeleton skeleton-panel" />
        <div className="skeleton skeleton-panel" />
      </div>
    </div>
  );
}
