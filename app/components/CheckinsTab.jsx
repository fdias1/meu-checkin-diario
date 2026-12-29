"use client";

import { useState } from "react";
import { getCheckinOptions } from "@/lib/activities";
import { formatLong, getStreaks, toDateKey } from "@/lib/dates";
import Calendar from "./Calendar";
import RetroactiveCheckinModal from "./RetroactiveCheckinModal";
import TodayCheckinModal from "./TodayCheckinModal";

const pluralDays = (count) => `${count} ${count === 1 ? "dia" : "dias"}`;

// Aqui tudo é contado por dia: vários check-ins no mesmo dia valem um.
export default function CheckinsTab({
  activities,
  doneByDate,
  count,
  goal,
  isGoalMet,
  today,
  onCheckin,
}) {
  const [openModal, setOpenModal] = useState(null);

  const currentYear = today.getFullYear();
  const dates = [...doneByDate.keys()];
  const streaks = getStreaks(dates, today);
  const remaining = Math.max(goal - count, 0);

  const options = getCheckinOptions(activities);
  const doneToday = doneByDate.get(toDateKey(today));
  const hasCheckedInToday = doneToday !== undefined;
  const isTodayFull = options.every(({ id }) => doneToday?.has(id));
  const namesToday = activities
    .filter(({ id }) => doneToday?.has(id))
    .map(({ name }) => name);

  const modalProps = {
    options,
    doneByDate,
    onClose: () => setOpenModal(null),
    onSubmit: onCheckin,
  };

  return (
    <>
      <section className="summary" aria-label="Resumo">
        <div className="summary-progress">
          {isGoalMet && <h2 className="summary-goal">Meta batida!</h2>}
          <p className="summary-count">
            <strong>{count}</strong> de {goal} em {currentYear}
          </p>
          <div
            className="progress"
            role="progressbar"
            aria-label="Progresso da meta"
            aria-valuemin={0}
            aria-valuemax={goal}
            aria-valuenow={Math.min(count, goal)}
          >
            <div
              className="progress-bar"
              style={{ width: `${Math.min((count / goal) * 100, 100)}%` }}
            />
          </div>
        </div>

        <div className="summary-today">
          <p className="summary-date">{formatLong(today)}</p>
          {hasCheckedInToday && !isTodayFull && (
            <p className="summary-done">
              ✓ Feito hoje{namesToday.length > 0 && `: ${namesToday.join(", ")}`}
            </p>
          )}
          <button
            className="button button-checkin"
            onClick={() => setOpenModal("today")}
            disabled={isTodayFull}
          >
            {isTodayFull
              ? "✓ Feito hoje"
              : hasCheckedInToday
              ? "Fazer outro check-in"
              : "Fazer check-in"}
          </button>
        </div>
      </section>

      <dl className="streaks">
        <div>
          <dt>Sequência atual</dt>
          <dd>{pluralDays(streaks.current)}</dd>
        </div>
        <div>
          <dt>Recorde</dt>
          <dd>{pluralDays(streaks.best)}</dd>
        </div>
        <div>
          <dt>Para a meta</dt>
          <dd>{remaining > 0 ? `faltam ${remaining}` : "concluída"}</dd>
        </div>
      </dl>

      <section className="card" aria-labelledby="year-title">
        <div className="year-header">
          <h2 id="year-title">{currentYear}</h2>
          <button
            className="button button-secondary"
            onClick={() => setOpenModal("retroactive")}
          >
            Adicionar dia esquecido
          </button>
        </div>
        <Calendar checkinDates={dates} currentYear={currentYear} />
      </section>

      {openModal === "today" && <TodayCheckinModal {...modalProps} />}
      {openModal === "retroactive" && <RetroactiveCheckinModal {...modalProps} />}
    </>
  );
}
