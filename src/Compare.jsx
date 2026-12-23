import { useState } from 'react';

export default function Compare({ entries }) {
  const [picks, setPicks] = useState(['philippine/bakunawa', 'philippine/minokawa']);
  const key = (e) => `${e.myth}/${e.id}`;
  return (
    <>
      <h1>Compare</h1>
      <p>Pick two entries and read them side by side.</p>
      <div className="grid">
        {picks.map((pick, i) => {
          const entry = entries.find((e) => key(e) === pick) ?? entries[i];
          return (
            <div className="panel" key={i}>
              <select aria-label={`Entry ${i + 1}`} value={key(entry)} onChange={(ev) => setPicks(picks.map((p, j) => (j === i ? ev.target.value : p)))}>
                {entries.map((e) => <option key={key(e)} value={key(e)}>{e.name} ({e.culture})</option>)}
              </select>
              <h3>{entry.name}</h3>
              <p className="say">{entry.pronunciation}</p>
              <p><b>{entry.type}</b> · {entry.culture}</p>
              <p>{entry.description}</p>
              <p><b>Themes:</b> {entry.tags.join(', ')}</p>
            </div>
          );
        })}
      </div>
    </>
  );
}
