"use client";

import { useEffect, useRef } from "react";
import { MONTHS, addDays, toDateKey } from "@/lib/dates";

const DAY_NAMES = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

export default function Calendar({ checkinDates, currentYear }) {
  const scrollRef = useRef(null);
  const done = new Set(checkinDates);
  const todayKey = toDateKey(new Date());

  // Em telas estreitas o ano não cabe: começa mostrando a semana atual.
  useEffect(() => {
    const scroller = scrollRef.current;
    const today = scroller?.querySelector(".is-today");
    if (!today) return;
    scroller.scrollLeft =
      today.offsetLeft - scroller.clientWidth + today.offsetWidth * 4;
  }, []);

  // O grid flui por coluna (semana), de domingo a sábado.
  const firstDay = new Date(currentYear, 0, 1);
  const offset = firstDay.getDay();
  const days = [];
  for (let d = firstDay; d.getFullYear() === currentYear; d = addDays(d, 1)) {
    days.push(d);
  }
  const weeks = Math.ceil((offset + days.length) / 7);

  return (
    <div className="calendar">
      <div className="calendar-days" aria-hidden="true">
        {DAY_NAMES.map((name) => (
          <span key={name}>{name}</span>
        ))}
      </div>

      <div
        className="calendar-scroll"
        ref={scrollRef}
        tabIndex={0}
        role="group"
        aria-label={`Check-ins de ${currentYear}`}
      >
        <div className="calendar-grid" style={{ "--weeks": weeks }}>
          {days.map((day, index) => {
            const column = Math.floor((index + offset) / 7) + 1;
            const key = toDateKey(day);
            const checked = done.has(key);
            const state = checked
              ? "is-done"
              : key > todayKey
              ? "is-future"
              : "is-missed";
            const label = `${day.getDate()} de ${MONTHS[day.getMonth()]}`;

            return [
              day.getDate() === 1 && (
                <span
                  key={`month-${key}`}
                  className="calendar-month"
                  style={{ gridColumn: `${column} / span 4` }}
                >
                  {MONTHS[day.getMonth()].slice(0, 3)}
                </span>
              ),
              <div
                key={key}
                className={`calendar-cell ${state} ${
                  key === todayKey ? "is-today" : ""
                }`}
                style={{ gridColumn: column, gridRow: day.getDay() + 2 }}
                title={checked ? `${label}: check-in feito` : label}
              />,
            ];
          })}
        </div>
      </div>
    </div>
  );
}
