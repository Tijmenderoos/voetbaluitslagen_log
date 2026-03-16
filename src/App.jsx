import React, { useState } from 'react';
import { useMatches } from './hooks/useMatches';
import MatchList from './components/MatchList';
import Standings from './components/Standings';
import Stats from './components/Stats';
import './index.css';

function App() {
  const { matches, addMatch, deleteMatch } = useMatches();
  const [activeTab, setActiveTab] = useState('list');

  const totalGoals = matches.reduce((acc, curr) => {
    const home = typeof curr.homeScore === 'number' ? curr.homeScore : 0;
    const away = typeof curr.awayScore === 'number' ? curr.awayScore : 0;
    return acc + home + away;
  }, 0);

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="brand">
          <h1>Eredivisie <span>Uitslagen</span></h1>
        </div>
        <div className="stats-badge">
          <span className="stat-value">{matches.length}</span> Wedstrijden
          <span className="stat-divider">|</span>
          <span className="stat-value">{totalGoals}</span> Doelpunten
        </div>
      </header>

      <nav className="app-nav">
        <button 
          className={`nav-btn ${activeTab === 'stand' ? 'active' : ''}`}
          onClick={() => setActiveTab('stand')}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20v-8"></path><path d="M6 20V10"></path><path d="M18 20V4"></path></svg>
          Huidige Stand
        </button>
        <button 
          className={`nav-btn ${activeTab === 'list' ? 'active' : ''}`}
          onClick={() => setActiveTab('list')}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg>
          Uitslagen per Speelronde
        </button>
        <button 
          className={`nav-btn ${activeTab === 'stats' ? 'active' : ''}`}
          onClick={() => setActiveTab('stats')}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
          Statistieken
        </button>
      </nav>

      <main className="app-content">
        {activeTab === 'stand' && (
          <div className="tab-pane animate-in" key="stand">
            <Standings />
          </div>
        )}
        {activeTab === 'list' && (
          <div className="tab-pane animate-in" key="list">
            <MatchList matches={matches} />
          </div>
        )}
        {activeTab === 'stats' && (
          <div className="tab-pane animate-in" key="stats">
            <Stats />
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
