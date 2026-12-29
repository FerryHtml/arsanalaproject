export default function AdminLoading() {
  return (
    <div className="route-skeleton" aria-busy="true" aria-label="Memuat halaman admin">
      <div className="skeleton-head">
        <div className="skeleton skeleton-title" />
        <div className="skeleton skeleton-subtitle" />
      </div>
      <div className="stats-grid">
        <div className="skeleton skeleton-stat" />
        <div className="skeleton skeleton-stat" />
        <div className="skeleton skeleton-stat" />
        <div className="skeleton skeleton-stat" />
      </div>
      <div className="skeleton skeleton-table" />
    </div>
  );
}
