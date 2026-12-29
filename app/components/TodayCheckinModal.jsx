"use client";

import { useState } from "react";
import { formatLong, toDateKey } from "@/lib/dates";
import ActivityPicker from "./ActivityPicker";
import Modal, { ModalActions } from "./Modal";

export default function TodayCheckinModal({ options, doneByDate, onClose, onSubmit }) {
  // Fixado na abertura: o dia não muda se a meia-noite passar com o modal aberto
  const [today] = useState(() => new Date());
  const doneIds = doneByDate.get(toDateKey(today));
  const available = options.filter(({ id }) => !doneIds?.has(id));

  const [activityId, setActivityId] = useState(
    available.length === 1 ? available[0].id : undefined
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async () => {
    if (activityId === undefined) return;
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit(toDateKey(today), activityId);
      onClose();
    } catch (err) {
      setError("Não foi possível registrar o check-in. Tente novamente.");
      setSubmitting(false);
    }
  };

  return (
    <Modal
      title="Check-in de hoje"
      description={<span className="sentence">{formatLong(today)}</span>}
      busy={submitting}
      onClose={onClose}
      onSubmit={handleSubmit}
    >
      <ActivityPicker
        options={options}
        doneIds={doneIds}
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
        disabled={activityId === undefined}
        label="Confirmar"
        busyLabel="Registrando..."
        onClose={onClose}
      />
    </Modal>
  );
}
