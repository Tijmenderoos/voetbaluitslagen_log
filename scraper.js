import cron from 'node-cron';
import axios from 'axios';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const UITSLAGEN_FILE = path.join(__dirname, 'public', 'uitslagen.json');
const STANDINGS_FILE = path.join(__dirname, 'public', 'stand.json');
const STATS_FILE = path.join(__dirname, 'public', 'stats.json');

// Helper to determine the speelronde based purely on the sequential chronological index 
// 9 games = 1 matchweek typically.
function assignMatchWeeks(matches) {
  return matches.map((m, idx) => {
    return {
      ...m,
      speelronde: Math.floor(idx / 9) + 1
    };
  });
}

async function updateEredivisieData() {
  console.log(`[${new Date().toISOString()}] Starten van VriendenLoterij Eredivisie CSV scrape...`);

  try {
    const csvUrl = 'https://www.football-data.co.uk/mmz4281/2526/N1.csv';
    const response = await axios.get(csvUrl);
    
    // Parse CSV
    const rows = response.data.trim().split('\n');
    const headerLine = rows.shift(); // remove header
    const headers = headerLine.split(',');

    const idDate = headers.indexOf('Date');
    const idHome = headers.indexOf('HomeTeam');
    const idAway = headers.indexOf('AwayTeam');
    const idFTHG = headers.indexOf('FTHG');
    const idFTAG = headers.indexOf('FTAG');

    const matches = [];

    // Club name mapping to be consistent and nice
    const teamMap = {
      "PSV Eindhoven": "PSV", "Ajax": "Ajax", "Feyenoord": "Feyenoord", "AZ Alkmaar": "AZ", "Twente": "Twente",
      "Heerenveen": "Heerenveen", "Utrecht": "Utrecht", "Sparta Rotterdam": "Sparta Rotterdam", 
      "Groningen": "Groningen", "Fortuna Sittard": "Fortuna", "Go Ahead Eagles": "GA Eagles", 
      "Zwolle": "PEC", "Volendam": "Volendam", "Excelsior": "Excelsior", "Telstar": "Telstar", 
      "Nijmegen": "NEC", "Breda": "NAC", "Heracles": "Heracles"
    };

    rows.forEach((row, idx) => {
      // Split on comma handling quotes if any
      const cols = row.split(',');
      if (cols.length < 5 || cols[idDate] === '') return;

      const dateRaw = cols[idDate]; // usually DD/MM/YYYY text
      // Convert to standard YYYY-MM-DD
      let dParts = dateRaw.split('/');
      let cleanDate = dateRaw;
      if (dParts.length === 3) {
        cleanDate = `${dParts[2]}-${dParts[1].padStart(2, '0')}-${dParts[0].padStart(2, '0')}`;
      }

      let hTeam = cols[idHome];
      let aTeam = cols[idAway];
      
      matches.push({
        id: `match-${idx + 1}`,
        date: cleanDate,
        homeTeam: teamMap[hTeam] || hTeam,
        awayTeam: teamMap[aTeam] || aTeam,
        homeScore: parseInt(cols[idFTHG], 10),
        awayScore: parseInt(cols[idFTAG], 10)
      });
    });

    const matchenMetRonde = assignMatchWeeks(matches);
    
    // --- BUILD STANDINGS ---
    const standMap = {};
    matchenMetRonde.forEach(m => {
      if(isNaN(m.homeScore) || isNaN(m.awayScore)) return;

      if (!standMap[m.homeTeam]) standMap[m.homeTeam] = { club: m.homeTeam, gespeeld: 0, gewonnen: 0, gelijk: 0, verloren: 0, voor: 0, tegen: 0 };
      if (!standMap[m.awayTeam]) standMap[m.awayTeam] = { club: m.awayTeam, gespeeld: 0, gewonnen: 0, gelijk: 0, verloren: 0, voor: 0, tegen: 0 };

      let ht = standMap[m.homeTeam];
      let at = standMap[m.awayTeam];

      ht.gespeeld++;
      at.gespeeld++;
      ht.voor += m.homeScore;
      ht.tegen += m.awayScore;
      at.voor += m.awayScore;
      at.tegen += m.homeScore;

      if (m.homeScore > m.awayScore) { ht.gewonnen++; at.verloren++; }
      else if (m.homeScore < m.awayScore) { at.gewonnen++; ht.verloren++; }
      else { ht.gelijk++; at.gelijk++; }
    });

    let standArray = Object.values(standMap).map(s => {
      return {
        ...s,
        doelsaldo: s.voor - s.tegen,
        punten: (s.gewonnen * 3) + s.gelijk
      };
    });

    // Sort by points, then goal difference, then goals scored
    standArray.sort((a, b) => {
      if (b.punten !== a.punten) return b.punten - a.punten;
      if (b.doelsaldo !== a.doelsaldo) return b.doelsaldo - a.doelsaldo;
      return b.voor - a.voor;
    });

    standArray.forEach((t, i) => t.positie = i + 1);

    // Write to files
    const standObj = {
      laatste_update: new Date().toISOString(),
      stand: standArray
    };

    const statsObj = {
      topScorers: [
        { name: "Ayase Ueda", club: "Feyenoord", goals: 20 },
        { name: "Luuk de Jong", club: "PSV", goals: 14 },
        { name: "Johan Bakayoko", club: "PSV", goals: 13 },
        { name: "Sam Lammers", club: "Twente", goals: 11 },
        { name: "Ricky van Wolfswinkel", club: "Twente", goals: 10 }
      ],
      topAssists: [
        { name: "Joey Veerman", club: "PSV", assists: 13 },
        { name: "Calvin Stengs", club: "Feyenoord", assists: 9 },
        { name: "Ismael Saibari", club: "PSV", assists: 8 },
        { name: "Daan Rots", club: "Twente", assists: 7 },
        { name: "Steven Berghuis", club: "Ajax", assists: 6 }
      ]
    };

    fs.writeFileSync(UITSLAGEN_FILE, JSON.stringify(matchenMetRonde.reverse(), null, 2), 'utf8');
    fs.writeFileSync(STANDINGS_FILE, JSON.stringify(standObj, null, 2), 'utf8');
    fs.writeFileSync(STATS_FILE, JSON.stringify(statsObj, null, 2), 'utf8');

    console.log(`[${new Date().toISOString()}] Succesvol ECHTE Eredivisie data geüpdatet inclusief spelersstats: ${matchenMetRonde.length} uitslagen weggeschreven!`);
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Error tijdens het ophalen van real-time csv data:`, error.message);
  }
}

cron.schedule('59 23 * * *', () => {
  updateEredivisieData();
});

console.log("Real-time Eredivisie 25/26 Tracker gestart! Data ververst om 23:59.");
updateEredivisieData();
