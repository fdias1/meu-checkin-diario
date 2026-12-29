"use client";

import { useState } from "react";
import { NO_ACTIVITY_NAME, getColorHex } from "@/lib/activities";
import ActivitiesModal from "./ActivitiesModal";
import ActivityGoals from "./ActivityGoals";
import GoalsModal from "./GoalsModal";
import StorageBar from "./StorageBar";

// Aqui cada check-in conta, mesmo que haja vários no mesmo dia.
export default function ActivitiesTab({
  activities,
  goals,
  checkins,
  isGoalMet,
  year,
  onSaveActivities,
  onSaveGoals,
}) {
  const [openModal, setOpenModal] = useState(null);
  const closeModal = () => setOpenModal(null);

  const countById = new Map();
  for (const { activityId } of checkins) {
    countById.set(activityId, (countById.get(activityId) ?? 0) + 1);
  }

  const items = activities.map(({ id, name, color }) => ({
    id,
    name,
    hex: getColorHex(color),
    count: countById.get(id) ?? 0,
    goal: goals.byActivity[id],
  }));
  const segments = [
    ...items,
    { id: null, name: NO_ACTIVITY_NAME, hex: null, count: countById.get(null) ?? 0 },
  ].filter(({ count }) => count > 0);

  return (
    <>
      <section className="summary summary-activities" aria-label="Todas as atividades">
        {isGoalMet && <h2 className="summary-goal">Meta batida!</h2>}
        <p className="summary-count">
          <strong>{checkins.length}</strong> de {goals.activities} atividades
        </p>
        <StorageBar segments={segments} goal={goals.activities} year={year} />
        <p className="summary-hint">
          {segments.length > 0
            ? "Toque em uma cor para ver a atividade."
            : "Seus check-ins do ano aparecem aqui, por atividade."}
        </p>
      </section>

      <section className="card" aria-labelledby="goals-title">
        <h2 id="goals-title">Metas por atividade</h2>
        <ActivityGoals items={items} />
      </section>

      <section className="card settings" aria-label="Configurações">
        <button
          className="button button-primary"
          onClick={() => setOpenModal("activities")}
        >
          Adicionar atividade
        </button>
        <button
          className="button button-secondary"
          onClick={() => setOpenModal("goals")}
        >
          Definir metas
        </button>
      </section>

      {openModal === "activities" && (
        <ActivitiesModal
          activities={activities}
          countById={countById}
          onClose={closeModal}
          onSubmit={onSaveActivities}
        />
      )}
      {openModal === "goals" && (
        <GoalsModal
          activities={activities}
          goals={goals}
          onClose={closeModal}
          onSubmit={onSaveGoals}
        />
      )}
    </>
  );
}
