"use client";

import { useEffect, useRef, useState } from "react";

// Barra única com todas as atividades, como a de armazenamento do macOS.
// segments: [{ id, name, hex, count }], sem itens zerados; hex null = sem atividade.
export default function StorageBar({ segments, goal, year }) {
  const wrapperRef = useRef(null);
  // { id, x }: x é o centro da porção, em % da largura da barra
  const [selected, setSelected] = useState(null);
  const total = segments.reduce((sum, { count }) => sum + count, 0);
  const active = segments.find(({ id }) => id === selected?.id);
  const isOpen = Boolean(active);

  useEffect(() => {
    if (!isOpen) return;
    const handlePointer = (e) => {
      if (!wrapperRef.current?.contains(e.target)) setSelected(null);
    };
    const handleKey = (e) => e.key === "Escape" && setSelected(null);
    document.addEventListener("pointerdown", handlePointer);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("pointerdown", handlePointer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [isOpen]);

  // Se as porções mudam de lugar, a posição guardada deixa de valer
  const layout = segments.map(({ id, count }) => `${id}:${count}`).join() + goal;
  useEffect(() => setSelected(null), [layout]);

  const toggle = (id, button) => {
    const center = button.offsetLeft + button.offsetWidth / 2;
    const x = (center / button.parentElement.offsetWidth) * 100;
    setSelected((current) => (current?.id === id ? null : { id, x }));
  };

  return (
    <div className="storage" ref={wrapperRef}>
      <div
        className="storage-bar"
        role="group"
        aria-label={`Atividades de ${year}: ${total} de ${goal}`}
        style={{ "--segments": segments.length }}
      >
        {segments.map(({ id, name, hex, count }) => (
          <button
            key={id ?? "none"}
            type="button"
            className={`storage-segment ${hex ? "" : "is-none"}`}
            style={{ flexGrow: count, backgroundColor: hex ?? undefined }}
            aria-label={`${name}: ${count}`}
            aria-pressed={active?.id === id}
            onClick={(e) => toggle(id, e.currentTarget)}
          />
        ))}
        {total < goal && (
          <span className="storage-free" style={{ flexGrow: goal - total }} />
        )}
      </div>

      <div role="status">
        {active && (
          // A key recria o balão a cada atividade: reaproveitado, o Safari do
          // iPhone pode continuar exibindo o texto da anterior
          <div key={active.id ?? "none"} style={{ "--x": `${selected.x}%` }}>
            <span className="balloon-arrow" />
            <div className="balloon">
              <strong>{active.name}</strong>
              <span>
                {active.count} {active.count === 1 ? "check-in" : "check-ins"}{" "}
                em {year}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
