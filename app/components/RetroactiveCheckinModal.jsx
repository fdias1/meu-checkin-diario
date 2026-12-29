"use client";

import { useEffect, useRef, useState } from "react";
import { MONTHS, formatLong, fromDateKey, toDateKey } from "@/lib/dates";

const WEEKDAYS = ["D", "S", "T", "Q", "Q", "S", "S"];

// Montado apenas enquanto está aberto, então o estado sempre começa limpo.
export default function RetroactiveCheckinModal({
  checkinDates,
  onClose,
  onSubmit,
}) {
  const dialogRef = useRef(null);
  const today = new Date();
  const year = today.getFullYear();
  const todayKey = toDateKey(today);

  const [month, setMonth] = useState(today.getMonth());
  const [selectedDate, setSelectedDate] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    // showModal() cuida do foco, do Esc e de bloquear o fundo.
    if (!dialogRef.current.open) dialogRef.current.showModal();
  }, []);

  const dismiss = () => {
    dialogRef.current?.close(); // devolve o foco ao botão que abriu o modal
    onClose();
  };

  const close = () => {
    if (!submitting) dismiss();
  };

  const changeMonth = (nextMonth) => {
    setMonth(nextMonth);
    setSelectedDate("");
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedDate) return;

    setSubmitting(true);
    setError(null);
    try {
      await onSubmit(selectedDate);
      dismiss();
    } catch (err) {
      setError("Não foi possível registrar o check-in. Tente novamente.");
      setSubmitting(false);
    }
  };

  const done = new Set(checkinDates);
  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  return (
    <dialog
      ref={dialogRef}
      className="modal"
      aria-labelledby="modal-title"
      onClose={onClose}
      onCancel={(e) => submitting && e.preventDefault()}
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      <form className="modal-body" onSubmit={handleSubmit}>
        <h2 id="modal-title">Check-in retroativo</h2>
        <p className="hint">Escolha o dia que você esqueceu de marcar.</p>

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
              const isDone = done.has(key);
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
                  disabled={submitting || isDone || key > todayKey}
                  aria-pressed={key === selectedDate}
                  aria-label={`${formatLong(date)}${
                    isDone ? ", check-in já feito" : ""
                  }`}
                  onClick={() => {
                    setSelectedDate(key);
                    setError(null);
                  }}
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

        {error && (
          <p className="message-error" role="alert">
            {error}
          </p>
        )}

        <div className="modal-actions">
          <button
            type="button"
            className="button button-secondary"
            onClick={close}
            disabled={submitting}
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="button button-primary"
            disabled={submitting || !selectedDate}
          >
            {submitting ? "Registrando..." : "Registrar dia"}
          </button>
        </div>
      </form>
    </dialog>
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
