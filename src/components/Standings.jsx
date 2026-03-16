import React, { useEffect, useState } from 'react';

export default function Standings() {
  const [standings, setStandings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState('');

  useEffect(() => {
    // Haal de stand op van de lokaal opgeslagen data (geüpdatet door de scraper)
    fetch('/stand.json')
      .then((res) => {
        if (!res.ok) throw new Error('Kon de stand niet ophalen');
        return res.json();
      })
      .then((data) => {
        setStandings(data.stand || []);
        setLastUpdated(data.laatste_update || '');
        setLoading(false);
      })
      .catch((err) => {
        console.error('Fout bij ophalen stand:', err);
        setError('Stand is nog niet beschikbaar. Zorg dat de scraper heeft gedraaid.');
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="loading-state">Laden van de actuele Eredivisie stand...</div>;
  if (error) return <div className="error-state">{error}</div>;

  return (
    <div className="standings-container">
      <h2>Eredivisie Stand 2025/2026</h2>
      {lastUpdated && <p className="last-updated">Laatst bijgewerkt: {new Date(lastUpdated).toLocaleString()}</p>}
      
      <div className="table-responsive">
        <table className="standings-table">
          <thead>
            <tr>
              <th>#</th>
              <th className="team-col">Club</th>
              <th title="Gespeeld">G</th>
              <th title="Punten">PNT</th>
              <th title="Gewonnen">W</th>
              <th title="Gelijk">G</th>
              <th title="Verloren">V</th>
              <th title="Doelpunten Voor">DV</th>
              <th title="Doelpunten Tegen">DT</th>
              <th title="Doelsaldo">DS</th>
            </tr>
          </thead>
          <tbody>
            {standings.map((team, index) => (
              <tr key={team.id || index}>
                <td className="position">{team.positie || index + 1}</td>
                <td className="team-name">{team.club}</td>
                <td>{team.gespeeld}</td>
                <td className="points">{team.punten}</td>
                <td>{team.gewonnen}</td>
                <td>{team.gelijk}</td>
                <td>{team.verloren}</td>
                <td>{team.voor}</td>
                <td>{team.tegen}</td>
                <td>{team.doelsaldo}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
