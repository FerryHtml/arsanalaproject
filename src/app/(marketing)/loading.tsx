export default function MarketingLoading() {
  return (
    <section className="container section route-skeleton" aria-busy="true" aria-label="Memuat halaman">
      <div className="skeleton-head" style={{ alignItems: "center", textAlign: "center", marginBottom: 32 }}>
        <div className="skeleton skeleton-title" style={{ width: "min(360px, 78%)" }} />
        <div className="skeleton skeleton-subtitle" style={{ width: "min(500px, 90%)" }} />
      </div>
      <div className="marketing-skeleton-grid">
        <div className="skeleton skeleton-card" />
        <div className="skeleton skeleton-card" />
        <div className="skeleton skeleton-card" />
      </div>
    </section>
  );
}
