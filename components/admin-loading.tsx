export function AdminLoading() {
  return (
    <div
      className="admin-loading"
      role="status"
      aria-label="Loading admin data"
    >
      <span className="sr-only">Loading admin data…</span>
      <div className="admin-loading-title" />
      <div className="admin-loading-metrics">
        {Array.from({ length: 4 }, (_, i) => (
          <i key={i} />
        ))}
      </div>
      <div className="admin-loading-panel" />
    </div>
  );
}
