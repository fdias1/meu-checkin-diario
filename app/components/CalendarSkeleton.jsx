"use client";

export default function CalendarSkeleton() {
  return (
    <div className="calendar-skeleton">
      <div className="skeleton-header">
        <div className="skeleton-day-labels">
          {[1, 2, 3, 4, 5, 6, 7].map((i) => (
            <div key={i} className="skeleton-day-label" />
          ))}
        </div>
        <div className="skeleton-weeks">
          {[1, 2, 3, 4, 5, 6, 7].map((row) => (
            <div key={row} className="skeleton-row">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52].map((col) => (
                <div key={col} className="skeleton-cell" />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

