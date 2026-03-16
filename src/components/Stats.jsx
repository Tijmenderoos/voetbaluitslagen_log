import React, { useEffect, useState } from 'react';

export default function Stats() {
  const [stats, setStats] = useState({ topScorers: [], topAssists: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch('/stats.json')
      .then((res) => {
        if (!res.ok) throw new Error('Kon de statistieken niet ophalen');
        return res.json();
      })
      .then((data) => {
        setStats(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Fout bij ophalen statistieken:', err);
        setError('Statistieken zijn momenteel niet beschikbaar.');
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="loading-state">Laden van actuele statistieken...</div>;
  if (error) return <div className="error-state">{error}</div>;

  return (
    <div className="stats-view-container">
      <div className="stats-card">
        <h2>Topscorers</h2>
        <div className="stats-list">
          {stats.topScorers.map((player, idx) => (
            <div className="stats-item" key={idx}>
              <span className="stats-rank">{idx + 1}</span>
              <div className="player-info">
                <span className="player-name">{player.name}</span>
                <span className="player-club">{player.club}</span>
              </div>
              <span className="stats-value">{player.goals} ⚽</span>
            </div>
          ))}
        </div>
      </div>

      <div className="stats-card">
        <h2>Top Assists</h2>
        <div className="stats-list">
          {stats.topAssists.map((player, idx) => (
            <div className="stats-item" key={idx}>
              <span className="stats-rank">{idx + 1}</span>
              <div className="player-info">
                <span className="player-name">{player.name}</span>
                <span className="player-club">{player.club}</span>
              </div>
              <span className="stats-value">{player.assists} 👟</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
