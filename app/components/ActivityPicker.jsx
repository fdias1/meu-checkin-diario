"use client";

import { getColorHex } from "@/lib/activities";

// `value` é o id da opção escolhida; undefined quando nada foi escolhido
// (null é a opção "sem atividade").
export default function ActivityPicker({
  options,
  doneIds,
  value,
  onChange,
  disabled,
}) {
  return (
    <fieldset className="activity-picker" disabled={disabled}>
      <legend>Atividade</legend>
      <div className="activity-options">
        {options.map(({ id, name, color }) => {
          const isDone = doneIds?.has(id) ?? false;
          return (
            <label key={id ?? "none"} className="activity-option">
              <input
                type="radio"
                name="activity"
                checked={value === id}
                disabled={isDone}
                onChange={() => onChange(id)}
              />
              <span
                className={`dot ${id === null ? "is-none" : ""}`}
                style={id === null ? undefined : { background: getColorHex(color) }}
              />
              <span className="activity-option-name">{name}</span>
              {isDone && <span className="activity-option-done">✓ Feito</span>}
            </label>
          );
        })}
      </div>
      {options[0].id === null && (
        <p className="hint">Cadastre atividades na aba Atividades.</p>
      )}
    </fieldset>
  );
}
