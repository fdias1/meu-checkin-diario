"use client";

import { useState } from "react";
import { MONTHS, formatLong, fromDateKey, toDateKey } from "@/lib/dates";
import ActivityPicker from "./ActivityPicker";
import Modal, { ModalActions } from "./Modal";

const WEEKDAYS = ["D", "S", "T", "Q", "Q", "S", "S"];

export default function RetroactiveCheckinModal({
  options,
  doneByDate,
  onClose,
  onSubmit,
}) {
  const today = new Date();
  const year = today.getFullYear();
  const todayKey = toDateKey(today);

  const [month, setMonth] = useState(today.getMonth());
  const [selectedDate, setSelectedDate] = useState("");
  const [activityId, setActivityId] = useState(
    options.length === 1 ? options[0].id : undefined
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const isAvailable = (id, date) => !doneByDate.get(date)?.has(id);

  const selectDate = (key) => {
    setSelectedDate(key);
    setError(null);
    // A atividade escolhida pode já ter check-in no novo dia
    if (!isAvailable(activityId, key)) setActivityId(undefined);
  };

  const changeMonth = (nextMonth) => {
    setMonth(nextMonth);
    setSelectedDate("");
    setError(null);
  };

  const handleSubmit = async () => {
    if (!selectedDate || activityId === undefined) return;

    setSubmitting(true);
    setError(null);
    try {
      await onSubmit(selectedDate, activityId);
      onClose();
    } catch (err) {
      setError("Não foi possível registrar o check-in. Tente novamente.");
      setSubmitting(false);
    }
  };

  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  return (
    <Modal
      title="Check-in retroativo"
      description="Escolha o dia que você esqueceu de marcar."
      busy={submitting}
      onClose={onClose}
      onSubmit={handleSubmit}
    >
      <div className="picker">
        <div className="picker-header">
          <button
            type="button"
            className="picker-nav"
            onClick={() => changeMonth(month - 1)}
            disabled={submitting || month === 0}
            aria-label="Mês anterior"
          >
            <Chevron direction="left" />
          </button>
          <span className="picker-month" aria-live="polite">
            {MONTHS[month]} de {year}
          </span>
          <button
            type="button"
            className="picker-nav"
            onClick={() => changeMonth(month + 1)}
            disabled={submitting || month >= today.getMonth()}
            aria-label="Próximo mês"
          >
            <Chevron direction="right" />
          </button>
        </div>

        <div className="picker-grid">
          {WEEKDAYS.map((day, index) => (
            <span key={index} className="picker-weekday" aria-hidden="true">
              {day}
            </span>
          ))}
          {Array.from({ length: daysInMonth }, (_, index) => {
            const date = new Date(year, month, index + 1);
            const key = toDateKey(date);
            const isDone = doneByDate.has(key);
            const isFull = !options.some(({ id }) => isAvailable(id, key));
            return (
              <button
                key={key}
                type="button"
                className={`picker-day ${isDone ? "is-done" : ""} ${
                  key === todayKey ? "is-today" : ""
                }`}
                style={
                  index === 0 ? { gridColumnStart: firstWeekday + 1 } : undefined
                }
                disabled={submitting || isFull || key > todayKey}
                aria-pressed={key === selectedDate}
                aria-label={`${formatLong(date)}${
                  isDone ? ", check-in já feito" : ""
                }`}
                onClick={() => selectDate(key)}
              >
                {index + 1}
              </button>
            );
          })}
        </div>
      </div>

      <p className="picker-selection" aria-live="polite">
        {selectedDate
          ? formatLong(fromDateKey(selectedDate))
          : "Nenhum dia selecionado"}
      </p>

      <ActivityPicker
        options={options}
        doneIds={doneByDate.get(selectedDate)}
        value={activityId}
        onChange={setActivityId}
        disabled={submitting}
      />

      {error && (
        <p className="message-error" role="alert">
          {error}
        </p>
      )}

      <ModalActions
        busy={submitting}
        disabled={!selectedDate || activityId === undefined}
        label="Registrar dia"
        busyLabel="Registrando..."
        onClose={onClose}
      />
    </Modal>
  );
}

function Chevron({ direction }) {
  return (
    <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
      <path
        d={direction === "left" ? "M12 5l-5 5 5 5" : "M8 5l5 5-5 5"}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
