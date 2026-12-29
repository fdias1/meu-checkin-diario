"use client";

// Uma barra por atividade, preenchida em relação à meta dela.
// items: [{ id, name, hex, count, goal }]; goal undefined = sem meta.
export default function ActivityGoals({ items }) {
  if (items.length === 0) {
    return (
      <p className="hint">
        Nenhuma atividade cadastrada. Adicione a primeira para acompanhar suas
        metas aqui.
      </p>
    );
  }

  return (
    <ul className="goals">
      {items.map(({ id, name, hex, count, goal }) => {
        const isMet = goal !== undefined && count >= goal;
        return (
          <li key={id} className={`goal ${isMet ? "is-met" : ""}`}>
            <div className="goal-header">
              <span className="dot" style={{ background: hex }} />
              <span className="goal-name">{name}</span>
              {isMet && <span className="goal-badge">Parabéns!</span>}
              <span className="goal-count">
                <strong>{count}</strong>
                {goal === undefined ? " · sem meta" : ` de ${goal}`}
              </span>
            </div>
            {goal === undefined ? (
              <div className="goal-track is-empty" />
            ) : (
              <div
                className="goal-track"
                role="progressbar"
                aria-label={`Meta de ${name}`}
                aria-valuemin={0}
                aria-valuemax={goal}
                aria-valuenow={Math.min(count, goal)}
              >
                <div
                  className="goal-fill"
                  style={{
                    width: `${Math.min((count / goal) * 100, 100)}%`,
                    backgroundColor: hex,
                  }}
                />
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
