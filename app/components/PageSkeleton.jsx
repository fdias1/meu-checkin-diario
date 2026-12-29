export default function PageSkeleton() {
  return (
    <div role="status" aria-label="Carregando check-ins">
      <div className="skeleton skeleton-summary" />
      <div className="skeleton skeleton-streaks" />
      <div className="skeleton skeleton-calendar" />
    </div>
  );
}
