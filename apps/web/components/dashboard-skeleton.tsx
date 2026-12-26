export type DashboardSkeletonKind =
  | "overview"
  | "list"
  | "editor"
  | "analytics"
  | "settings"
  | "notifications";

export function DashboardSkeleton({
  kind = "overview",
}: {
  kind?: DashboardSkeletonKind;
}) {
  return (
    <div
      className={`dashboard-skeleton dashboard-skeleton-${kind}`}
      aria-busy="true"
      aria-label="Loading dashboard"
    >
      <div className="dashboard-skeleton-heading">
        <span />
        <span />
      </div>
      {kind === "overview" && (
        <>
          <div className="dashboard-skeleton-welcome">
            <span />
            <span />
          </div>
          <div className="dashboard-skeleton-grid">
            {Array.from({ length: 6 }, (_, index) => (
              <div key={index}>
                <span />
                <span />
              </div>
            ))}
          </div>
          <div className="dashboard-skeleton-columns">
            <div className="dashboard-skeleton-panel">
              <span />
              <span />
              <span />
            </div>
            <div className="dashboard-skeleton-panel">
              <span />
              <span />
              <span />
            </div>
          </div>
        </>
      )}
      {kind === "list" && (
        <div className="dashboard-skeleton-panel">
          <div className="dashboard-skeleton-toolbar">
            <span />
            <span />
          </div>
          {Array.from({ length: 4 }, (_, index) => (
            <div className="dashboard-skeleton-row" key={index}>
              <span />
              <span />
              <span />
            </div>
          ))}
        </div>
      )}
      {kind === "editor" && (
        <div className="dashboard-skeleton-editor">
          <div className="dashboard-skeleton-panel">
            <div className="dashboard-skeleton-toolbar">
              <span />
              <span />
              <span />
            </div>
            {Array.from({ length: 4 }, (_, index) => (
              <div className="dashboard-skeleton-row" key={index}>
                <span />
                <span />
              </div>
            ))}
          </div>
          <div className="dashboard-skeleton-panel">
            <span />
            <span />
            <span />
          </div>
        </div>
      )}
      {kind === "analytics" && (
        <>
          <div className="dashboard-skeleton-grid dashboard-skeleton-five">
            {Array.from({ length: 5 }, (_, index) => (
              <div key={index}>
                <span />
                <span />
              </div>
            ))}
          </div>
          <div className="dashboard-skeleton-panel">
            <span />
            <span />
            <span />
          </div>
        </>
      )}
      {kind === "settings" && (
        <div className="dashboard-skeleton-panel">
          <div className="dashboard-skeleton-toolbar">
            <span />
            <span />
            <span />
          </div>
          {Array.from({ length: 3 }, (_, index) => (
            <div className="dashboard-skeleton-row" key={index}>
              <span />
              <span />
            </div>
          ))}
        </div>
      )}
      {kind === "notifications" && (
        <div className="dashboard-skeleton-panel">
          <span />
          <span />
          <span />
        </div>
      )}
    </div>
  );
}
