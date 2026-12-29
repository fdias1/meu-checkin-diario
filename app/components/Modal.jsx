"use client";

import { useLayoutEffect, useRef } from "react";

// Monte apenas enquanto estiver aberto, para o estado sempre começar limpo.
// Com `locked`, clicar fora não fecha (evita perder edições por engano).
export default function Modal({
  title,
  description,
  busy = false,
  locked = false,
  onClose,
  onSubmit,
  children,
}) {
  const dialogRef = useRef(null);

  useLayoutEffect(() => {
    // showModal() cuida do foco, do Esc e de bloquear o fundo.
    // Fechar antes de desmontar devolve o foco a quem abriu o modal.
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="modal"
      aria-labelledby="modal-title"
      // O Strict Mode fecha e reabre ao montar; ignora esse evento atrasado
      onClose={(e) => !e.currentTarget.open && onClose()}
      onCancel={(e) => busy && e.preventDefault()}
      onClick={(e) =>
        e.target === e.currentTarget && !busy && !locked && onClose()
      }
    >
      <form
        className="modal-body"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (!busy) onSubmit();
        }}
      >
        <h2 id="modal-title">{title}</h2>
        {description && <p className="hint">{description}</p>}
        {children}
      </form>
    </dialog>
  );
}

export function ModalActions({ busy, disabled, label, busyLabel, onClose }) {
  return (
    <div className="modal-actions">
      <button
        type="button"
        className="button button-secondary"
        onClick={onClose}
        disabled={busy}
      >
        Cancelar
      </button>
      <button
        type="submit"
        className="button button-primary"
        disabled={busy || disabled}
      >
        {busy ? busyLabel : label}
      </button>
    </div>
  );
}
