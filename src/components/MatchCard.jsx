import React from 'react';

export default function MatchCard({ match }) {
  const hasPlayed = match.homeScore !== '' && match.awayScore !== '' && match.homeScore !== null;
  
  return (
    <div className="match-card">
      <div className="match-card-content">
        <div className="team-container home-team">
          <span className="team-name">{match.homeTeam}</span>
        </div>
        
        <div className="score-container">
          {hasPlayed ? (
            <div className="score-display">
              <span className="score">{match.homeScore}</span>
              <span className="score-divider">-</span>
              <span className="score">{match.awayScore}</span>
            </div>
          ) : (
            <div className="time-display">TBD</div>
          )}
          <span className="match-date">
            {new Date(match.date).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' })}
          </span>
        </div>
        
        <div className="team-container away-team">
          <span className="team-name">{match.awayTeam}</span>
        </div>
      </div>
      <div className="match-status">
        {match.speelronde ? `Speelronde ${match.speelronde}` : 'Uitslag'}
      </div>
    </div>
  );
}
