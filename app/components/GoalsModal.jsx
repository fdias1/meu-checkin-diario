"use client";

import { useState } from "react";
import {
  MAX_ACTIVITIES_GOAL,
  MAX_DAYS_GOAL,
  getColorHex,
} from "@/lib/activities";
import Modal, { ModalActions } from "./Modal";

const isGoal = (text, max) =>
  /^\d+$/.test(text) && Number(text) >= 1 && Number(text) <= max;

const onlyDigits = (text) => text.replace(/\D/g, "");

export default function GoalsModal({ activities, goals, onClose, onSubmit }) {
  const [days, setDays] = useState(String(goals.days));
  const [total, setTotal] = useState(String(goals.activities));
  const [byActivity, setByActivity] = useState(() =>
    Object.fromEntries(
      activities.map(({ id }) => [id, String(goals.byActivity[id] ?? "")])
    )
  );
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const edit = (setter) => (value) => {
    setter(value);
    setTouched(true);
    setError(null);
  };

  const save = async () => {
    if (!isGoal(days, MAX_DAYS_GOAL)) {
      setError(`A meta de dias deve ser de 1 a ${MAX_DAYS_GOAL}.`);
      return;
    }
    if (!isGoal(total, MAX_ACTIVITIES_GOAL)) {
      setError(`A meta de atividades deve ser de 1 a ${MAX_ACTIVITIES_GOAL}.`);
      return;
    }
    const filled = activities.filter(({ id }) => byActivity[id] !== "");
    const invalid = filled.find(({ id }) => !isGoal(byActivity[id], MAX_DAYS_GOAL));
    if (invalid) {
      setError(`A meta de ${invalid.name} deve ser de 1 a ${MAX_DAYS_GOAL}.`);
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({
        days: Number(days),
        activities: Number(total),
        byActivity: Object.fromEntries(
          filled.map(({ id }) => [id, Number(byActivity[id])])
        ),
      });
      onClose();
    } catch (err) {
      setError("Não foi possível salvar as metas. Tente novamente.");
      setSubmitting(false);
    }
  };

  return (
    <Modal
      title="Metas do ano"
      busy={submitting}
      locked={touched}
      onClose={onClose}
      onSubmit={save}
    >
      <fieldset className="goal-form" disabled={submitting}>
        <div className="goal-totals">
          <label>
            <NumberInput value={days} onChange={edit(setDays)} />
            dias
          </label>
          <label>
            <NumberInput value={total} onChange={edit(setTotal)} />
            atividades
          </label>
        </div>

        {activities.length === 0 ? (
          <p className="hint">
            Cadastre atividades para definir uma meta para cada uma.
          </p>
        ) : (
          <>
            <h3>Por atividade</h3>
            <p className="hint">Deixe em branco para não ter meta.</p>
            <ul className="activity-list">
              {activities.map(({ id, name, color }) => (
                <li key={id}>
                  <label>
                    <span className="dot" style={{ background: getColorHex(color) }} />
                    <span className="activity-list-name">{name}</span>
                    <NumberInput
                      value={byActivity[id]}
                      placeholder="–"
                      onChange={edit((value) =>
                        setByActivity((current) => ({ ...current, [id]: value }))
                      )}
                    />
                  </label>
                </li>
              ))}
            </ul>
          </>
        )}
      </fieldset>

      {error && (
        <p className="message-error" role="alert">
          {error}
        </p>
      )}

      <ModalActions
        busy={submitting}
        disabled={!touched}
        label="Salvar metas"
        busyLabel="Salvando..."
        onClose={onClose}
      />
    </Modal>
  );
}

function NumberInput({ value, onChange, placeholder }) {
  return (
    <input
      className="field"
      type="text"
      inputMode="numeric"
      autoComplete="off"
      maxLength={4}
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(onlyDigits(e.target.value))}
    />
  );
}
