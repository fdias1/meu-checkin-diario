"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Calendar from "../components/Calendar";
import CalendarSkeleton from "../components/CalendarSkeleton";
import StatsSkeleton from "../components/StatsSkeleton";
import ButtonSkeleton from "../components/ButtonSkeleton";
import RetroactiveCheckinModal from "../components/RetroactiveCheckinModal";
import confetti from "canvas-confetti";

export default function UserCheckinPage() {
  const params = useParams();
  const username = params?.username;
  
  const [checkinDates, setCheckinDates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const currentYear = new Date().getFullYear();
  const totalGoal = 300;

  // Validate username format
  const isValidUsername = (username) => {
    if (!username || username.length < 3 || username.length > 30) {
      return false;
    }
    const usernameRegex = /^[a-zA-Z0-9_-]+$/;
    return usernameRegex.test(username);
  };

  // Fetch checkins on component mount or when username changes
  useEffect(() => {
    if (username && isValidUsername(username)) {
      fetchCheckins();
    } else {
      setError("Username inválido. Use apenas letras, números, hífens e underscores (3-30 caracteres).");
      setLoading(false);
    }
  }, [username]);

  const fetchCheckins = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/checkins?username=${encodeURIComponent(username)}`);
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to fetch checkins");
      }
      const data = await response.json();
      setCheckinDates(data);
      setError(null);
    } catch (err) {
      setError(err.message || "Erro ao carregar check-ins. Tente novamente.");
      console.error("Error fetching checkins:", err);
    } finally {
      setLoading(false);
    }
  };

  const triggerConfetti = () => {
    const duration = 3000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

    function randomInRange(min, max) {
      return Math.random() * (max - min) + min;
    }

    const interval = setInterval(function () {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
      });
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
      });
    }, 250);
  };

  const handleCheckin = async () => {
    setSubmitting(true);
    setError(null);
    setSuccess(false);

    try {
      const response = await fetch("/api/checkins", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to create checkin");
      }

      const newCheckin = await response.json();
      const today = new Date().toISOString().split("T")[0];
      
      // Add today to checkin dates
      setCheckinDates([...checkinDates, today]);
      
      // Trigger confetti
      triggerConfetti();
      
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err.message || "Erro ao registrar check-in. Tente novamente.");
      console.error("Error creating checkin:", err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetroactiveCheckin = async (date) => {
    const response = await fetch("/api/checkins", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ username, date }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || "Failed to create checkin");
    }

    const newCheckin = await response.json();
    
    // Add the date to checkin dates if not already present
    if (!checkinDates.includes(date)) {
      setCheckinDates([...checkinDates, date].sort());
    }
    
    // Trigger confetti
    triggerConfetti();
    
    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
  };

  const checkinCount = checkinDates.length;
  const progress = (checkinCount / totalGoal) * 100;
  const today = new Date().toISOString().split("T")[0];
  const hasCheckedInToday = checkinDates.includes(today);

  if (!username || !isValidUsername(username)) {
    return (
      <div className="container">
        <h1>📝 Meu Check-in Diário</h1>
        <div className="error-message">
          Username inválido. Use apenas letras, números, hífens e underscores (3-30 caracteres).
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <h1>📝 Meu Check-in Diário - @{username}</h1>

      {loading ? (
        <StatsSkeleton />
      ) : (
        <div className="stats-section">
          <div className="stats-card">
            <div className="stats-number">{checkinCount}</div>
            <div className="stats-label">de {totalGoal} check-ins</div>
          </div>
          <div className="progress-bar-container">
            <div
              className="progress-bar"
              style={{ width: `${Math.min(progress, 100)}%` }}
            />
          </div>
        </div>
      )}

      {loading ? (
        <ButtonSkeleton />
      ) : (
        <div className="checkin-section">
          <button
            onClick={handleCheckin}
            disabled={submitting || hasCheckedInToday}
            className={`checkin-button ${hasCheckedInToday ? "disabled" : ""} ${
              success ? "success" : ""
            }`}
          >
            {submitting
              ? "Registrando..."
              : hasCheckedInToday
              ? "✓ Check-in já feito hoje!"
              : "Fazer Check-in Hoje"}
          </button>

          {error && (
            <div className="toast toast-error">
              {error}
            </div>
          )}
          {success && (
            <div className="toast toast-success">
              🎉 Check-in registrado com sucesso!
            </div>
          )}
        </div>
      )}

      <div className="calendar-section">
        <h2>Calendário {currentYear}</h2>
        {loading ? (
          <CalendarSkeleton />
        ) : (
          <>
            <Calendar checkinDates={checkinDates} currentYear={currentYear} />
            <div className="retroactive-link-container">
              <button
                onClick={() => setIsModalOpen(true)}
                className="retroactive-link"
                type="button"
              >
                Adicionar check-in retroativo
              </button>
            </div>
          </>
        )}
      </div>

      <RetroactiveCheckinModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleRetroactiveCheckin}
        username={username}
      />
    </div>
  );
}

