'use client';

import { useState, useEffect } from 'react';

export default function Home() {
  const [checkins, setCheckins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    content: ''
  });

  // Fetch checkins on component mount
  useEffect(() => {
    fetchCheckins();
  }, []);

  const fetchCheckins = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/checkins');
      if (!response.ok) {
        throw new Error('Failed to fetch checkins');
      }
      const data = await response.json();
      setCheckins(data);
      setError(null);
    } catch (err) {
      setError('Erro ao carregar check-ins. Tente novamente.');
      console.error('Error fetching checkins:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await fetch('/api/checkins', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create checkin');
      }

      const newCheckin = await response.json();
      setCheckins([newCheckin, ...checkins]);
      setFormData({
        date: new Date().toISOString().split('T')[0],
        content: ''
      });
      setSuccess('Check-in registrado com sucesso!');
    } catch (err) {
      setError(err.message || 'Erro ao registrar check-in. Tente novamente.');
      console.error('Error creating checkin:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const formatDateTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="container">
      <h1>📝 Meu Check-in Diário</h1>

      <div className="form-section">
        <h2>Novo Check-in</h2>
        {error && <div className="error">{error}</div>}
        {success && <div className="success">{success}</div>}
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="date">Data:</label>
            <input
              type="date"
              id="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="content">Conteúdo:</label>
            <textarea
              id="content"
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              placeholder="Descreva seu check-in do dia..."
              required
            />
          </div>

          <button type="submit" disabled={submitting}>
            {submitting ? 'Registrando...' : 'Registrar Check-in'}
          </button>
        </form>
      </div>

      <div className="checkins-section">
        <h2>Check-ins Registrados</h2>
        
        {loading ? (
          <div className="loading">Carregando check-ins...</div>
        ) : checkins.length === 0 ? (
          <div className="empty-state">
            <p>Nenhum check-in registrado ainda.</p>
            <p>Comece registrando seu primeiro check-in acima!</p>
          </div>
        ) : (
          <div className="checkins-list">
            {checkins.map((checkin) => (
              <div key={checkin.id} className="checkin-item">
                <div className="checkin-date">
                  📅 {formatDate(checkin.date)}
                </div>
                <div className="checkin-content">{checkin.content}</div>
                <div className="checkin-meta">
                  Registrado em: {formatDateTime(checkin.created_at)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

