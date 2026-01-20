"use client";

import { useState } from "react";

export default function RetroactiveCheckinModal({ isOpen, onClose, onSubmit, username }) {
  const [selectedDate, setSelectedDate] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // Set max date to today
  const today = new Date().toISOString().split("T")[0];
  
  // Set min date to first day of current year
  const currentYear = new Date().getFullYear();
  const minDate = `${currentYear}-01-01`;

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!selectedDate) {
      setError("Por favor, selecione uma data");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      await onSubmit(selectedDate);
      // Reset form and close modal on success
      setSelectedDate("");
      onClose();
    } catch (err) {
      setError(err.message || "Erro ao registrar check-in. Tente novamente.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setSelectedDate("");
    setError(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Adicionar Check-in Retroativo</h3>
          <button className="modal-close" onClick={handleClose} aria-label="Fechar">
            ×
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label htmlFor="checkin-date">Selecione a data:</label>
            <input
              type="date"
              id="checkin-date"
              value={selectedDate}
              onChange={(e) => {
                setSelectedDate(e.target.value);
                setError(null);
              }}
              min={minDate}
              max={today}
              className="date-input"
              required
            />
          </div>

          {error && (
            <div className="modal-error">
              {error}
            </div>
          )}

          <div className="modal-actions">
            <button
              type="button"
              onClick={handleClose}
              className="modal-button modal-button-secondary"
              disabled={submitting}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="modal-button modal-button-primary"
              disabled={submitting || !selectedDate}
            >
              {submitting ? "Registrando..." : "Confirmar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
