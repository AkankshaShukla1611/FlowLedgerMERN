function Skeleton({ className = '', style }) {
  return <div className={`skeleton ${className}`.trim()} style={style} aria-hidden="true" />;
}

export function StatCardSkeleton() {
  return (
    <div className="glass-card stat-card-skeleton">
      <Skeleton className="skeleton-icon" />
      <Skeleton className="skeleton-label" />
      <Skeleton className="skeleton-value" />
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="dashboard-content">
      <div className="page-header-skeleton">
        <Skeleton className="skeleton-title" />
        <Skeleton className="skeleton-subtitle" />
      </div>
      <div className="stats-grid">
        {[1, 2, 3, 4].map((i) => (
          <StatCardSkeleton key={i} />
        ))}
      </div>
      <div className="dashboard-grid">
        <div className="glass-card panel-skeleton">
          <Skeleton className="skeleton-panel-title" />
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="skeleton-input" />
          ))}
        </div>
        <div className="glass-card panel-skeleton">
          <Skeleton className="skeleton-panel-title" />
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="skeleton-row" />
          ))}
        </div>
      </div>
    </div>
  );
}

export default Skeleton;
