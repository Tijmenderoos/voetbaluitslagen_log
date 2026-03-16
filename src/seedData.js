export const generateMockMatches = (standings) => {
  const matches = [];
  const teams = JSON.parse(JSON.stringify(standings));
  let matchIdCounter = 1;

  // Track remaining games to win, draw, lose
  teams.forEach(t => {
    t.rem_w = t.gewonnen;
    t.rem_d = t.gelijk;
    t.rem_l = t.verloren;
  });

  // helper func to get a team
  const findTeam = (filterFunc) => teams.sort(() => 0.5 - Math.random()).find(filterFunc);

  // 1. Generate Wins/Losses
  let totalW = teams.reduce((s, t) => s + t.rem_w, 0);
  while (totalW > 0) {
    const winner = teams.sort((a,b)=>b.rem_w - a.rem_w).find(t => t.rem_w > 0);
    const loser = teams.sort((a,b)=>b.rem_l - a.rem_l).find(t => t.rem_l > 0 && t.club !== winner.club);
    
    if (winner && loser) {
      matches.push({
        id: `mock-${matchIdCounter++}`,
        homeTeam: winner.club,
        awayTeam: loser.club,
        homeScore: Math.floor(Math.random() * 3) + 1, // Winner scores 1-3
        awayScore: 0, // Loser scores 0
        date: new Date(Date.now() - Math.floor(Math.random() * 10000000000)).toISOString().split('T')[0],
      });
      winner.rem_w--;
      loser.rem_l--;
      totalW--;
    } else {
      break; // failsafe
    }
  }

  // 2. Generate Draws
  let totalD = teams.reduce((s, t) => s + t.rem_d, 0) / 2;
  while (totalD > 0) {
    const t1 = teams.sort((a,b)=>b.rem_d - a.rem_d).find(t => t.rem_d > 0);
    const t2 = teams.sort((a,b)=>b.rem_d - a.rem_d).find(t => t.rem_d > 0 && t.club !== t1.club);

    if (t1 && t2) {
      const drawScore = Math.floor(Math.random() * 3); // 0-0, 1-1, 2-2
      matches.push({
        id: `mock-${matchIdCounter++}`,
        homeTeam: t1.club,
        awayTeam: t2.club,
        homeScore: drawScore,
        awayScore: drawScore,
        date: new Date(Date.now() - Math.floor(Math.random() * 10000000000)).toISOString().split('T')[0],
      });
      t1.rem_d--;
      t2.rem_d--;
      totalD--;
    } else {
      break; // failsafe
    }
  }

  // Opmerking: we hebben de precieze Doelpunten Voor / Tegen genegeerd, 
  // en gewoon random kloppende W/G/L uitslagen verzonnen omdat de stand vaststaat 
  // via stand.json en deze uitslagen als dummy in het logboek komen.
  
  return matches;
};
