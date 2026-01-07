"use client";

export default function StatsSkeleton() {
  return (
    <div className="stats-section">
      <div className="stats-card">
        <div className="skeleton-stats-number" />
        <div className="skeleton-stats-label" />
      </div>
      <div className="progress-bar-container">
        <div className="skeleton-progress-bar" />
      </div>
    </div>
  );
}

