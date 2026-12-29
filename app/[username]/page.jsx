"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import confetti from "canvas-confetti";
import ActivitiesTab from "../components/ActivitiesTab";
import Celebration from "../components/Celebration";
import CheckinsTab from "../components/CheckinsTab";
import PageSkeleton from "../components/PageSkeleton";
import TabBar from "../components/TabBar";
import { groupByDate, resolveCheckins } from "@/lib/activities";

const ACTIVITIES_HASH = "#atividades";
const USERNAME_REGEX = /^[a-zA-Z0-9_-]{3,30}$/;

async function requestJson(url, options) {
  const response = await fetch(url, options);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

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
  const isValid = USERNAME_REGEX.test(username ?? "");

  const [tab, setTab] = useState("checkins");
  const [savedCheckins, setSavedCheckins] = useState([]);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [success, setSuccess] = useState(false);
  const [effectPaused, setEffectPaused] = useState(false);
  const successTimer = useRef(null);
  const scrollRef = useRef(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setLoadFailed(false);
    try {
      const query = `?username=${encodeURIComponent(username)}`;
      const [checkins, settings] = await Promise.all([
        requestJson(`/api/checkins${query}`),
        requestJson(`/api/settings${query}`),
      ]);
      setSavedCheckins(checkins);
      setSettings(settings);
    } catch (err) {
      setLoadFailed(true);
      console.error("Error loading data:", err);
    } finally {
      setLoading(false);
    }
  }, [username]);

  useEffect(() => {
    if (isValid) fetchData();
  }, [isValid, fetchData]);

  // A aba fica na URL para sobreviver a recarregar a página
  useEffect(() => {
    if (window.location.hash === ACTIVITIES_HASH) setTab("atividades");
  }, []);

  const changeTab = (nextTab) => {
    setTab(nextTab);
    window.history.replaceState(
      null,
      "",
      window.location.pathname + (nextTab === "atividades" ? ACTIVITIES_HASH : "")
    );
    // No celular quem rola é o contêiner; no desktop, a página
    scrollRef.current?.scrollTo(0, 0);
    window.scrollTo(0, 0);
  };

  useEffect(() => () => clearTimeout(successTimer.current), []);

  const registerCheckin = async (date, activityId) => {
    const response = await fetch("/api/checkins", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, date, activityId }),
    });
    // 409: já registrado em outra aba ou aparelho; basta refletir aqui
    if (!response.ok && response.status !== 409) {
      throw new Error(`HTTP ${response.status}`);
    }

    setSavedCheckins((checkins) => [...checkins, { date, activityId }]);
    triggerConfetti();
    setSuccess(true);
    clearTimeout(successTimer.current);
    successTimer.current = setTimeout(() => setSuccess(false), 3000);
  };

  const saveSettings = async (changes) => {
    setSettings(
      await requestJson("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, ...changes }),
      })
    );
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

  const isReady = !loading && !loadFailed;
  const today = new Date();
  const currentYear = today.getFullYear();
  const isThisYear = (date) => date.startsWith(`${currentYear}-`);

  const activities = settings?.activities ?? [];
  const goals = settings?.goals;
  const checkins = resolveCheckins(savedCheckins, activities);
  const doneByDate = groupByDate(checkins);

  // As metas são anuais; as sequências usam todo o histórico para não quebrar na virada.
  const yearCheckins = checkins.filter(({ date }) => isThisYear(date));
  const dayCount = [...doneByDate.keys()].filter(isThisYear).length;
  const isGoalMet =
    isReady &&
    (tab === "checkins"
      ? dayCount >= goals.days
      : yearCheckins.length >= goals.activities);

  return (
    <div className={isGoalMet ? "is-celebrating" : undefined}>
      <div className="app-scroll" ref={scrollRef}>
        <main className="page">
          {isGoalMet && <Celebration paused={effectPaused} />}

          <header className="page-header">
            <Link href="/" className="page-brand">
              Meu Check-in Diário
            </Link>
            <h1>@{username}</h1>
            {isGoalMet && (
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
              <h2>Não foi possível carregar seus dados</h2>
              <p>Verifique sua conexão e tente de novo.</p>
              <button className="button button-primary" onClick={fetchData}>
                Tentar de novo
              </button>
            </div>
          ) : tab === "checkins" ? (
            <CheckinsTab
              activities={activities}
              doneByDate={doneByDate}
              count={dayCount}
              goal={goals.days}
              isGoalMet={isGoalMet}
              today={today}
              onCheckin={registerCheckin}
            />
          ) : (
            <ActivitiesTab
              activities={activities}
              goals={goals}
              checkins={yearCheckins}
              isGoalMet={isGoalMet}
              year={currentYear}
              onSaveActivities={(activities) => saveSettings({ activities })}
              onSaveGoals={(goals) => saveSettings({ goals })}
            />
          )}
        </main>
      </div>

      <TabBar active={tab} onChange={changeTab} />

      <div className="toast-region" role="status">
        {success && <div className="toast">Check-in registrado</div>}
      </div>
    </div>
  );
}
