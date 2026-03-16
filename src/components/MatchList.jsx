import React, { useState } from 'react';
import MatchCard from './MatchCard';

export default function MatchList({ matches }) {
  const [filterRonde, setFilterRonde] = useState('all');

  if (matches.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">⚽</div>
        <h3>Geen Uitslagen</h3>
        <p>Er zijn (nog) geen uitslagen bekend voor deze periode.</p>
      </div>
    );
  }

  // Identify all unique rounds for the filter
  const rondes = [...new Set(matches.map(m => m.speelronde).filter(Boolean))].sort((a,b) => b - a);

  // Filter matches based on selection
  let filteredMatches = matches;
  if (filterRonde !== 'all') {
    filteredMatches = matches.filter(m => m.speelronde && m.speelronde.toString() === filterRonde.toString());
  }

  // Sort remaining matches by date descending
  const sortedMatches = [...filteredMatches].sort((a, b) => new Date(b.date) - new Date(a.date));

  return (
    <div className="match-list-view">
      <div className="filter-controls">
        <label htmlFor="ronde-select">Filter per Speelronde:</label>
        <select 
          id="ronde-select" 
          value={filterRonde}
          onChange={(e) => setFilterRonde(e.target.value)}
        >
          <option value="all">Alle Speelrondes (Laatste eerst)</option>
          {rondes.map(r => (
            <option key={r} value={r}>Speelronde {r}</option>
          ))}
        </select>
      </div>

      <div className="match-list">
        {sortedMatches.map((match) => (
          <MatchCard key={match.id} match={match} />
        ))}
      </div>
    </div>
  );
}
