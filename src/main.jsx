import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { geoNaturalEarth1, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import world from 'world-atlas/land-110m.json';
import { House, Compass, Info, Crown, PawPrint, Shield, BookOpen, MapPin, Gem, Search, Shuffle, CheckCheck } from 'lucide-react';
import '@fontsource/cormorant-garamond/600.css';
import '@fontsource/cormorant-garamond/700.css';
import '@fontsource/alegreya-sans/400.css';
import '@fontsource/alegreya-sans/700.css';
import './style.css';
import Account, { supabase } from './Account.jsx';
import EditForm from './EditForm.jsx';
import Review from './Review.jsx';

const TYPES = {
  deity: [Crown, 'Deities'], creature: [PawPrint, 'Creatures'], hero: [Shield, 'Heroes'],
  story: [BookOpen, 'Stories'], place: [MapPin, 'Places'], artifact: [Gem, 'Artifacts'],
};

const projection = geoNaturalEarth1().fitSize([800, 420], { type: 'Sphere' });
const land = geoPath(projection)(feature(world, world.objects.land));

const get = (name) => fetch(`./api/${name}.json`).then((r) => {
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

function Logo() {
  return (
    <svg width="36" height="36" viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 20C15 16 9 16 4 18v15c5-2 11-2 16 2 5-4 11-4 16-2V18c-5-2-11-2-16 2zM20 20v15" />
      <circle cx="20" cy="9" r="5" />
    </svg>
  );
}

function TypeLabel({ type }) {
  const Icon = TYPES[type][0];
  return <span className="type"><Icon size={16} aria-hidden="true" /> {type}</span>;
}

function Cards({ entries }) {
  if (!entries.length) return <p>No entries found. Try another word or category.</p>;
  return (
    <div className="grid">
      {entries.map((e) => (
        <a className="card" style={{ '--tint': e.color }} key={`${e.myth}-${e.id}`} href={`#/entry/${e.myth}/${e.id}`}>
          {e.image && <img className="thumb" src={`./images/${e.image}`} alt="" loading="lazy" />}
          <TypeLabel type={e.type} />
          <h3>{e.name}</h3>
          <p>{e.summary}</p>
          <small>{e.culture}</small>
        </a>
      ))}
    </div>
  );
}

function Filterable({ entries, searchable }) {
  const [type, setType] = useState('all');
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const shown = entries.filter((e) =>
    (type === 'all' || e.type === type) &&
    [e.name, e.culture, e.summary, ...e.tags].join(' ').toLowerCase().includes(q));
  return (
    <>
      {searchable && (
        <label className="search"><Search size={18} aria-hidden="true" />
          <input aria-label="Search entries" placeholder="Search a name or theme, like moon" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
      )}
      <div className="filters">
        <button aria-pressed={type === 'all'} onClick={() => setType('all')}>All</button>
        {Object.entries(TYPES).filter(([t]) => entries.some((e) => e.type === t)).map(([t, [Icon, label]]) => (
          <button key={t} aria-pressed={type === t} onClick={() => setType(t)}><Icon size={16} aria-hidden="true" />{label}</button>
        ))}
      </div>
      <p className="count">{shown.length} entries</p>
      <Cards entries={shown} />
    </>
  );
}

function Home({ myths, entries }) {
  const random = () => {
    const e = entries[Math.floor(Math.random() * entries.length)];
    location.hash = `/entry/${e.myth}/${e.id}`;
  };
  return (
    <>
      <h2>Old stories, by place</h2>
      <p>Choose a pin or a collection to read about its gods, creatures and tales.</p>
      <button className="action" onClick={random}><Shuffle size={16} aria-hidden="true" />Random entry</button>
      <svg className="map" viewBox="0 0 800 420" role="group" aria-label="Map of mythologies">
        <path className="land" d={land} />
        {myths.map((m) => {
          const [x, y] = projection(m.location);
          return (
            <a key={m.id} href={`#/myth/${m.id}`} aria-label={m.name}>
              <title>{m.name}</title>
              <g transform={`translate(${x} ${y})`}>
                <path className="pin" style={{ fill: m.color }} d="M0 0C-3-8-11-13-11-22a11 11 0 1 1 22 0C11-13 3-8 0 0z" />
                <circle cy="-22" r="4" fill="#fff" />
              </g>
            </a>
          );
        })}
      </svg>
      <div className="grid">
        {myths.map((m) => (
          <a className="card" key={m.id} href={`#/myth/${m.id}`} style={{ '--tint': m.color }}>
            <h3>{m.name}</h3>
            <p>{m.overview}</p>
            <small>{m.region}, {entries.filter((e) => e.myth === m.id).length} entries</small>
          </a>
        ))}
      </div>
    </>
  );
}

function Entry({ entry, entries }) {
  const related = entries.filter((e) => e !== entry && e.tags.some((t) => entry.tags.includes(t))).slice(0, 4);
  return (
    <article>
      <a href={`#/myth/${entry.myth}`}>Back to collection</a>
      <h2>{entry.name}</h2>
      {entry.pronunciation && <p><i>Say it: {entry.pronunciation}</i></p>}
      <p><TypeLabel type={entry.type} /> · {entry.culture}</p>
      {entry.image && (
        <figure>
          <img src={`./images/${entry.image}`} alt={entry.name} />
          <figcaption>{entry.imageCredit}. <a href={entry.imageSource}>Source</a></figcaption>
        </figure>
      )}
      <p className="lead">{entry.summary}</p>
      <p>{entry.description}</p>
      <p><b>Themes:</b> {entry.tags.join(', ')}</p>
      <EditForm key={`${entry.myth}/${entry.id}`} entry={entry} />
      <h3>Sources</h3>
      <ul>{entry.sources.map((s) => <li key={s}>{s}</li>)}</ul>
      {related.length > 0 && <><h3>Shares a theme</h3><Cards entries={related} /></>}
    </article>
  );
}

function About() {
  return (
    <article>
      <h2>About Myth Understood</h2>
      <p>Myth Understood is a student project that gathers short introductions to mythologies and sacred traditions from different places. It began with an interest in how different peoples explain the sun, the sea, death and the beginning of the world.</p>
      <h3>Reading with care</h3>
      <p>Stories change between communities and tellers, so an entry is one short introduction and not the official version. Several of these traditions are living religions.</p>
      <h3>Sources</h3>
      <p>Each entry names a work for further reading. Corrections are welcome.</p>
      <h3>Contribute</h3>
      <p>Suggest an entry or a fix through a pull request on GitHub. CONTRIBUTING.md explains the format.</p>
      <h3>Open data</h3>
      <p>Start at <a href="./api/index.json">api/index.json</a>, then open <code>api/&lt;id&gt;.json</code> for one collection.</p>
    </article>
  );
}

function App() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);
  const [page = '', a, b] = useHash();

  useEffect(() => {
  const load = async () => {
    const myths = await get('index');
    const { data: rows, error } = await supabase
      .from('entries').select('myth, data').order('position');
    const lists = !error && rows.length
      ? myths.map((m) => rows.filter((r) => r.myth === m.id).map((r) => r.data))
      : await Promise.all(myths.map((m) => get(m.id)));
    const entries = lists.flatMap((list, i) =>
      list.map((e) => ({ ...e, myth: myths[i].id, color: myths[i].color })));
    setData({ myths, entries });
  };
  load().catch(() => setError(true));
}, []);

  let view = <p>{error ? 'Could not load the entries. Refresh to try again.' : 'Loading...'}</p>;
  if (page === 'about') view = <About />;
  else if (data) {
    const myth = data.myths.find((m) => m.id === a);
    const entry = data.entries.find((e) => e.myth === a && e.id === b);
    if (page === 'explore') view = <><h2>Explore every entry</h2><p>Search across all collections or pick a category.</p><Filterable searchable entries={data.entries} /></>;
    else if (page === 'review') view = <Review entries={data.entries} />;
    else if (page === 'myth' && myth) view = <><h2>{myth.name}</h2><p>{myth.overview}</p><Filterable key={myth.id} entries={data.entries.filter((e) => e.myth === myth.id)} /></>;
    else if (page === 'entry' && entry) view = <Entry entry={entry} entries={data.entries} />;
    else view = <Home {...data} />;
  }

  return (
    <>
      <header>
        <a className="brand" href="#/"><Logo /> Myth Understood</a>
        <nav>
          {[['', 'Home', House], ['explore', 'Explore', Compass], ['about', 'About', Info], ['review', 'Review', CheckCheck]].map(([to, label, Icon]) => (
            <a key={label} href={`#/${to}`} aria-current={page === to ? 'page' : undefined}><Icon size={20} aria-hidden="true" />{label}</a>
          ))}
        </nav>
        <Account />
      </header>
      <main>{view}</main>
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);
