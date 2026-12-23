import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

const get = (name) =>
  fetch(`./api/${name}.json`).then((r) => {
    if (!r.ok) throw new Error(name);
    return r.json();
  });

function useHash() {
  const [hash, setHash] = useState(location.hash);
  useEffect(() => {
    const onChange = () => { setHash(location.hash); window.scrollTo(0, 0); };
    addEventListener('hashchange', onChange);
    return () => removeEventListener('hashchange', onChange);
  }, []);
  return hash.replace(/^#\/?/, '').split('/');
}

function Cards({ entries }) {
  if (!entries.length) return <p>No entries found.</p>;
  return (
    <div className="grid">
      {entries.map((e) => (
        <a className="card" key={`${e.myth}-${e.id}`} href={`#/entry/${e.myth}/${e.id}`}>
          <small>{e.culture} · {e.type}</small>
          <h3>{e.name}</h3>
          <p>{e.summary}</p>
        </a>
      ))}
    </div>
  );
}

function Home({ myths, entries }) {
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const found = entries.filter((e) =>
    [e.name, e.culture, e.type, e.summary, ...e.tags].join(' ').toLowerCase().includes(q)
  );
  return (
    <>
      <p>Gods, creatures, heroes and stories from around the world.</p>
      <input aria-label="Search" placeholder="Search: moon, water, hero..." value={query}
        onChange={(e) => setQuery(e.target.value)} />
      {q ? <Cards entries={found} /> : (
        <div className="grid">
          {myths.map((m) => (
            <a className="card" key={m.id} href={`#/myth/${m.id}`}>
              <small>{m.region}</small>
              <h2>{m.name}</h2>
              <p>{m.overview}</p>
            </a>
          ))}
        </div>
      )}
    </>
  );
}

function Myth({ myth, entries }) {
  const [type, setType] = useState('all');
  const own = entries.filter((e) => e.myth === myth.id);
  const types = ['all', ...new Set(own.map((e) => e.type))];
  return (
    <>
      <h2>{myth.name}</h2>
      <p>{myth.overview}</p>
      <div className="tabs">
        {types.map((t) => (
          <button key={t} aria-pressed={t === type} onClick={() => setType(t)}>{t}</button>
        ))}
      </div>
      <Cards entries={own.filter((e) => type === 'all' || e.type === type)} />
    </>
  );
}

function Entry({ entry, entries }) {
  const related = entries
    .filter((e) => e !== entry && e.tags.some((t) => entry.tags.includes(t)))
    .slice(0, 4);
  return (
    <article>
      <small>{entry.culture} · {entry.type}</small>
      <h2>{entry.name}</h2>
      <p>{entry.summary}</p>
      <p className="tags">{entry.tags.map((t) => <span key={t}>{t}</span>)}</p>
      <h3>Sources</h3>
      <ul>{entry.sources.map((s) => <li key={s}>{s}</li>)}</ul>
      {related.length > 0 && <><h3>Related</h3><Cards entries={related} /></>}
    </article>
  );
}

function About() {
  return (
    <article>
      <h2>About and contribute</h2>
      <p>The data is open. Read it at <a href="./api/index.json">api/index.json</a>, then
        fetch <code>api/&lt;id&gt;.json</code> for each mythology.</p>
      <p>To add or correct an entry, open a pull request. See CONTRIBUTING.md in the repository.</p>
    </article>
  );
}

function App() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);
  const [page, a, b] = useHash();

  useEffect(() => {
    get('index').then(async (myths) => {
      const lists = await Promise.all(myths.map((m) => get(m.id)));
      const entries = lists.flatMap((list, i) => list.map((e) => ({ ...e, myth: myths[i].id })));
      setData({ myths, entries });
    }).catch(() => setError(true));
  }, []);

  let view = <p>{error ? 'Could not load the entries.' : 'Loading...'}</p>;
  if (data) {
    const myth = data.myths.find((m) => m.id === a);
    const entry = data.entries.find((e) => e.myth === a && e.id === b);
    if (page === 'about') view = <About />;
    else if (page === 'myth' && myth) view = <Myth key={myth.id} myth={myth} entries={data.entries} />;
    else if (page === 'entry' && entry) view = <Entry entry={entry} entries={data.entries} />;
    else view = <Home {...data} />;
  }

  return (
    <>
      <header>
        <h1><a href="#/">Lore &amp; Behold</a></h1>
        <nav><a href="#/">Explore</a> <a href="#/about">About</a></nav>
      </header>
      <main>{view}</main>
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);
