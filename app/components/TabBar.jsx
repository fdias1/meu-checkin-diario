"use client";

const TABS = [
  {
    id: "checkins",
    label: "Check-ins",
    path: "M4 6.5h16V20H4zM4 10.5h16M8 4v4M16 4v4M8.5 15l2.5 2.5 4.5-4.5",
  },
  {
    id: "atividades",
    label: "Atividades",
    path: "M3 12h4l3-8 4 16 3-8h4",
  },
];

export default function TabBar({ active, onChange }) {
  return (
    <nav className="tab-bar" aria-label="Seções">
      {TABS.map(({ id, label, path }) => (
        <button
          key={id}
          type="button"
          className="tab"
          aria-current={id === active ? "page" : undefined}
          onClick={() => onChange(id)}
        >
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
            <path
              d={path}
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          {label}
        </button>
      ))}
    </nav>
  );
}
