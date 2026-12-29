"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import confetti from "canvas-confetti";
import Calendar from "../components/Calendar";
import Celebration from "../components/Celebration";
import PageSkeleton from "../components/PageSkeleton";
import RetroactiveCheckinModal from "../components/RetroactiveCheckinModal";
import { formatLong, getStreaks, toDateKey } from "@/lib/dates";

const TOTAL_GOAL = 300;
const USERNAME_REGEX = /^[a-zA-Z0-9_-]{3,30}$/;

const isDev = process.env.NODE_ENV === "development";

const pluralDays = (count) => `${count} ${count === 1 ? "dia" : "dias"}`;

function triggerConfetti() {
  const options = {
    particleCount: 80,
    spread: 70,
    startVelocity: 45,
    colors: ["#1f8a4c", "#c4f07a", "#123a26", "#ffffff"],
    zIndex: 3000,
    disableForReducedMotion: true,
  };
  confetti({ ...options, angle: 60, origin: { x: 0, y: 0.7 } });
  confetti({ ...options, angle: 120, origin: { x: 1, y: 0.7 } });
}

export default function UserCheckinPage() {
  const username = useParams()?.username;
  // Só em desenvolvimento: /usuario?meta=batida simula a meta concluída.
  const simulateGoal = useSearchParams().get("meta") === "batida" && isDev;
  const isValid = USERNAME_REGEX.test(username ?? "");

  const [checkinDates, setCheckinDates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [effectPaused, setEffectPaused] = useState(false);
  const successTimer = useRef(null);

  const fetchCheckins = useCallback(async () => {
    setLoading(true);
    setLoadFailed(false);
    try {
      const response = await fetch(
        `/api/checkins?username=${encodeURIComponent(username)}`
      );
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      setCheckinDates(await response.json());
    } catch (err) {
      setLoadFailed(true);
      console.error("Error fetching checkins:", err);
    } finally {
      setLoading(false);
    }
  }, [username]);

  useEffect(() => {
    if (isValid) fetchCheckins();
  }, [isValid, fetchCheckins]);

  useEffect(() => () => clearTimeout(successTimer.current), []);

  const registerCheckin = async (date) => {
    const response = await fetch("/api/checkins", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, date }),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    setCheckinDates((dates) =>
      dates.includes(date) ? dates : [...dates, date]
    );
    triggerConfetti();
    setSuccess(true);
    clearTimeout(successTimer.current);
    successTimer.current = setTimeout(() => setSuccess(false), 3000);
  };

  const handleCheckin = async () => {
    setSubmitting(true);
    setError(null);
    try {
      await registerCheckin(toDateKey(new Date()));
    } catch (err) {
      setError("Não foi possível registrar o check-in. Tente novamente.");
      console.error("Error creating checkin:", err);
    } finally {
      setSubmitting(false);
    }
  };

  if (!isValid) {
    return (
      <main className="page">
        <div className="notice">
          <h1>Username inválido</h1>
          <p>Use de 3 a 30 letras, números, hífens ou underscores.</p>
          <Link href="/" className="button button-primary">
            Escolher outro username
          </Link>
        </div>
      </main>
    );
  }

  const today = new Date();
  const currentYear = today.getFullYear();
  // A meta é anual; as sequências usam todo o histórico para não quebrar na virada.
  const yearCount = checkinDates.filter((date) =>
    date.startsWith(`${currentYear}-`)
  ).length;
  const count = simulateGoal ? Math.max(yearCount, TOTAL_GOAL) : yearCount;
  const isCelebrating = !loading && !loadFailed && count >= TOTAL_GOAL;
  const remaining = Math.max(TOTAL_GOAL - count, 0);
  const hasCheckedInToday = checkinDates.includes(toDateKey(today));
  const streaks = getStreaks(checkinDates, today);

  return (
    <main className={`page ${isCelebrating ? "is-celebrating" : ""}`}>
      {isCelebrating && <Celebration paused={effectPaused} />}

      <header className="page-header">
        <Link href="/" className="page-brand">
          Meu Check-in Diário
        </Link>
        <h1>@{username}</h1>
        {isCelebrating && (
          <button
            className="motion-toggle"
            onClick={() => setEffectPaused((paused) => !paused)}
            aria-label={effectPaused ? "Retomar animação" : "Pausar animação"}
            title={effectPaused ? "Retomar animação" : "Pausar animação"}
          >
            <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
              <path
                d={effectPaused ? "M4 2.5v11l9-5.5z" : "M4 3h3v10H4zM9 3h3v10H9z"}
                fill="currentColor"
              />
            </svg>
          </button>
        )}
      </header>

      {loading ? (
        <PageSkeleton />
      ) : loadFailed ? (
        <div className="notice" role="alert">
          <h2>Não foi possível carregar seus check-ins</h2>
          <p>Verifique sua conexão e tente de novo.</p>
          <button className="button button-primary" onClick={fetchCheckins}>
            Tentar de novo
          </button>
        </div>
      ) : (
        <>
          <section className="summary" aria-label="Resumo">
            <div className="summary-progress">
              {isCelebrating && (
                <h2 className="summary-goal">Meta batida!</h2>
              )}
              <p className="summary-count">
                <strong>{count}</strong> de {TOTAL_GOAL} em {currentYear}
              </p>
              <div
                className="progress"
                role="progressbar"
                aria-label="Progresso da meta"
                aria-valuemin={0}
                aria-valuemax={TOTAL_GOAL}
                aria-valuenow={Math.min(count, TOTAL_GOAL)}
              >
                <div
                  className="progress-bar"
                  style={{ width: `${Math.min((count / TOTAL_GOAL) * 100, 100)}%` }}
                />
              </div>
            </div>

            <div className="summary-today">
              <p className="summary-date">{formatLong(today)}</p>
              <button
                className="button button-checkin"
                onClick={handleCheckin}
                disabled={submitting || hasCheckedInToday}
              >
                {submitting
                  ? "Registrando..."
                  : hasCheckedInToday
                  ? "✓ Feito hoje"
                  : "Fazer check-in"}
              </button>
              {error && (
                <p className="summary-error" role="alert">
                  {error}
                </p>
              )}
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

          <section className="year" aria-labelledby="year-title">
            <div className="year-header">
              <h2 id="year-title">{currentYear}</h2>
              <button
                className="button button-secondary"
                onClick={() => setIsModalOpen(true)}
              >
                Adicionar dia esquecido
              </button>
            </div>
            <Calendar
              checkinDates={checkinDates}
              currentYear={currentYear}
            />
          </section>
        </>
      )}

      {isModalOpen && (
        <RetroactiveCheckinModal
          checkinDates={checkinDates}
          onClose={() => setIsModalOpen(false)}
          onSubmit={registerCheckin}
        />
      )}

      <div className="toast-region" role="status">
        {success && <div className="toast">Check-in registrado</div>}
      </div>
    </main>
  );
}
