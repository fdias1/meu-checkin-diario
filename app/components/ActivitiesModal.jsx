"use client";

import { useRef, useState } from "react";
import {
  MAX_ACTIVITIES,
  MAX_NAME_LENGTH,
  PALETTE,
  getColorHex,
  isSameName,
  normalizeName,
} from "@/lib/activities";
import Modal, { ModalActions } from "./Modal";

const nextColor = (items) =>
  (PALETTE.find(({ id }) => !items.some(({ color }) => color === id)) ??
    PALETTE[items.length % PALETTE.length]).id;

// Edita um rascunho da lista; nada é gravado até "Salvar".
export default function ActivitiesModal({ activities, countById, onClose, onSubmit }) {
  const [items, setItems] = useState(() =>
    activities.map((activity) => ({ ...activity, key: activity.id }))
  );
  const [name, setName] = useState("");
  const [color, setColor] = useState(() => nextColor(activities));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const nameRef = useRef(null);
  const draftCount = useRef(0);

  const isDirty =
    name.trim() !== "" ||
    items.length !== activities.length ||
    items.some(({ key }, index) => key !== activities[index].id);

  const orphaned = activities
    .filter(({ id }) => !items.some(({ key }) => key === id))
    .reduce((sum, { id }) => sum + (countById.get(id) ?? 0), 0);

  // Devolve a lista com a atividade digitada, ou null se ela for inválida
  const withTyped = () => {
    const newName = normalizeName(name);
    const problem = !newName
      ? "Digite o nome da atividade."
      : items.some((item) => isSameName(item.name, newName))
      ? `"${newName}" já está na lista.`
      : items.length >= MAX_ACTIVITIES
      ? `O limite é de ${MAX_ACTIVITIES} atividades.`
      : null;
    setError(problem);
    if (problem) {
      nameRef.current?.focus();
      return null;
    }
    const key = `novo-${draftCount.current++}`;
    return [...items, { key, id: null, name: newName, color }];
  };

  const add = () => {
    const next = withTyped();
    if (!next) return;
    setItems(next);
    setName("");
    setColor(nextColor(next));
    nameRef.current?.focus();
  };

  const move = (index, step) => {
    const next = [...items];
    [next[index], next[index + step]] = [next[index + step], next[index]];
    setItems(next);
  };

  const remove = (key) => {
    setItems(items.filter((item) => item.key !== key));
    setError(null);
  };

  const save = async () => {
    // Um nome digitado e não adicionado também conta
    const next = name.trim() ? withTyped() : items;
    if (!next) return;

    setSubmitting(true);
    setError(null);
    try {
      await onSubmit(next.map(({ id, name, color }) => ({ id, name, color })));
      onClose();
    } catch (err) {
      setError("Não foi possível salvar as atividades. Tente novamente.");
      setSubmitting(false);
    }
  };

  return (
    <Modal
      title="Atividades"
      description="Cadastre, remova e ordene suas atividades físicas."
      busy={submitting}
      locked={isDirty}
      onClose={onClose}
      onSubmit={save}
    >
      <fieldset className="activity-form" disabled={submitting}>
        <label htmlFor="activity-name">Nova atividade</label>
        <div className="activity-form-row">
          <input
            id="activity-name"
            ref={nameRef}
            className="field"
            type="text"
            value={name}
            maxLength={MAX_NAME_LENGTH}
            placeholder="Corrida"
            autoComplete="off"
            onChange={(e) => {
              setName(e.target.value);
              setError(null);
            }}
            onKeyDown={(e) => {
              // isComposing: Enter que só confirma um acento ou sugestão
              if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
              e.preventDefault();
              add();
            }}
          />
          <button type="button" className="button button-secondary" onClick={add}>
            Adicionar
          </button>
        </div>

        <div className="palette" role="radiogroup" aria-label="Cor">
          {PALETTE.map(({ id, name: colorName, hex }) => (
            <label key={id} className="swatch" title={colorName}>
              <input
                type="radio"
                name="color"
                aria-label={colorName}
                checked={color === id}
                onChange={() => setColor(id)}
              />
              <span style={{ background: hex }} />
            </label>
          ))}
        </div>
      </fieldset>

      {error && (
        <p className="message-error" role="alert">
          {error}
        </p>
      )}

      {items.length === 0 ? (
        <p className="hint activity-list-empty">Nenhuma atividade na lista.</p>
      ) : (
        <ul className="activity-list">
          {items.map((item, index) => (
            <li key={item.key}>
              <span className="dot" style={{ background: getColorHex(item.color) }} />
              <span className="activity-list-name">{item.name}</span>
              <IconButton
                label={`Mover ${item.name} para cima`}
                path="M5 12l5-5 5 5"
                disabled={submitting || index === 0}
                onClick={() => move(index, -1)}
              />
              <IconButton
                label={`Mover ${item.name} para baixo`}
                path="M5 8l5 5 5-5"
                disabled={submitting || index === items.length - 1}
                onClick={() => move(index, 1)}
              />
              <IconButton
                label={`Remover ${item.name}`}
                path="M6 6l8 8M14 6l-8 8"
                disabled={submitting}
                onClick={() => remove(item.key)}
              />
            </li>
          ))}
        </ul>
      )}

      {orphaned > 0 && (
        <p className="hint" role="status">
          {orphaned === 1
            ? "1 check-in deste ano passará"
            : `${orphaned} check-ins deste ano passarão`}{" "}
          a aparecer como “sem atividade definida”.
        </p>
      )}

      <ModalActions
        busy={submitting}
        disabled={!isDirty}
        label="Salvar"
        busyLabel="Salvando..."
        onClose={onClose}
      />
    </Modal>
  );
}

function IconButton({ label, path, disabled, onClick }) {
  return (
    <button
      type="button"
      className="icon-button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
    >
      <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
        <path
          d={path}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}
