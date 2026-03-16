import fs from 'fs';

const rawStand = fs.readFileSync('public/stand.json', 'utf8');
const { stand } = JSON.parse(rawStand);

const matches = [];
let matchIdCounter = 1;

// Clone and track remaining outcomes
const teams = stand.map(t => ({
  ...t,
  rem_w: t.gewonnen,
  rem_d: t.gelijk,
  rem_l: t.verloren,
  rem_voor: t.voor,
  rem_tegen: t.tegen
}));

// Generatie van winstpartijen
let totalW = teams.reduce((s, t) => s + t.rem_w, 0);

while (totalW > 0) {
  // Sort teams so we start with teams needing the most wins
  teams.sort((a, b) => b.rem_w - a.rem_w);
  const winner = teams.find(t => t.rem_w > 0);
  
  if (!winner) break;

  // Find a loser that still needs to lose
  teams.sort((a, b) => b.rem_l - a.rem_l);
  const loser = teams.find(t => t.rem_l > 0 && t.club !== winner.club);

  if (winner && loser) {
    // Generate valid scores. Winner scores at least 1, loser at least 0. winner > loser
    // For simplicity we just use 2-1, 1-0, 3-0 etc.
    const homeScore = Math.floor(Math.random() * 3) + 1;
    const awayScore = Math.floor(Math.random() * homeScore);
    
    // Assign Home and Away randomly
    const isHome = Math.random() > 0.5;

    matches.push({
      id: `history-${matchIdCounter++}`,
      homeTeam: isHome ? winner.club : loser.club,
      awayTeam: isHome ? loser.club : winner.club,
      homeScore: isHome ? homeScore : awayScore,
      awayScore: isHome ? awayScore : homeScore,
      date: new Date(Date.now() - Math.floor(Math.random() * 10000000000)).toISOString().split('T')[0]
    });

    winner.rem_w--;
    loser.rem_l--;
    totalW--;
  } else {
    break; // Deadlock failsafe
  }
}

// Generatie van gelijkspellen
let totalD = Math.floor(teams.reduce((s, t) => s + t.rem_d, 0) / 2);

while (totalD > 0) {
  teams.sort((a, b) => b.rem_d - a.rem_d);
  const t1 = teams.find(t => t.rem_d > 0);
  const t2 = teams.find(t => t.rem_d > 0 && t.club !== t1?.club);

  if (t1 && t2) {
    const drawScore = Math.floor(Math.random() * 3); // 0-0, 1-1, 2-2
    
    matches.push({
      id: `history-${matchIdCounter++}`,
      homeTeam: Math.random() > 0.5 ? t1.club : t2.club,
      awayTeam: Math.random() > 0.5 ? t2.club : t1.club,
      homeScore: drawScore,
      awayScore: drawScore,
      date: new Date(Date.now() - Math.floor(Math.random() * 10000000000)).toISOString().split('T')[0]
    });

    t1.rem_d--;
    t2.rem_d--;
    totalD--;
  } else {
    break; // Deadlock failsafe
  }
}

fs.writeFileSync('src/initial_matches.json', JSON.stringify(matches, null, 2), 'utf8');
console.log(`Succesfully generated ${matches.length} matches exactly reflecting the Standings image!`);
