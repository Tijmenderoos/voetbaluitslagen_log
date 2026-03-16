import { useState, useEffect } from 'react';

export function useMatches() {
  const [matches, setMatches] = useState([]);

  useEffect(() => {
    fetch('/uitslagen.json')
      .then(r => {
        if (!r.ok) throw new Error('Data niet gevonden');
        return r.json();
      })
      .then(data => {
        setMatches(data);
      })
      .catch(e => console.error("Kon actuele uitslagen niet downloaden", e));
  }, []);

  return { matches, addMatch: () => {}, deleteMatch: () => {} };
}
