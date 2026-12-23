import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { House, Compass, Info, CheckCheck, Crown, PawPrint, Shield, BookOpen, MapPin, Gem, Search, Shuffle, ArrowLeft, Volume2, LayoutGrid, Columns2, CirclePlus } from 'lucide-react';
import '@fontsource/graduate/400.css';
import '@fontsource/work-sans/400.css';
import '@fontsource/work-sans/600.css';
import './style.css';
import Account, { supabase } from './Account.jsx';
import EditForm from './EditForm.jsx';
import ReportButton from './ReportButton.jsx';
import Review from './Review.jsx';
import AddEntry from './AddEntry.jsx';
import Compare from './Compare.jsx';
import { SaveButton, readSaved } from './saved.jsx';
import WorldMap, { PLACES } from './WorldMap.jsx';

const COLORS = { egyptian: '#9a6a00', aztec: '#00796b', celtic: '#2e7d32', hindu: '#b0305c', yoruba: '#3949ab', philippine: '#b23b1e', greek: '#1565a8', norse: '#455a64', japanese: '#7b2d6e' };
const TYPES = { deity: [Crown, 'Deities'], creature: [PawPrint, 'Creatures'], hero: [Shield, 'Heroes'], story: [BookOpen, 'Stories'], place: [MapPin, 'Places'], artifact: [Gem, 'Artifacts'] };

const get = (name) => fetch(`./api/${name}.json`).then((r) => { if (!r.ok) throw new Error(name); return r.json(); });

function useHash() {
  const [hash, setHash] = useState(location.hash);
  useEffect(() => {
    const onChange = () => { setHash(location.hash); window.scrollTo(0, 0); };
    addEventListener('hashchange', onChange);
    return () => removeEventListener('hashchange', onChange);
  }, []);
  return hash.replace(/^#\/?/, '').split('/');
}

// Twin peaks (M), a rising sun, and a boat-shaped U on the water.
function Logo() {
  return (
    <svg width="46" height="46" viewBox="0 0 64 64" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="32" cy="32" r="31" fill="#14213d" />
      <circle cx="32" cy="17" r="6" fill="#f2b134" />
      <path d="M13 36V19l9 10M51 36V19l-9 10M22 29l10 9 10-9" stroke="#fff" strokeWidth="3.5" />
      <path d="M17 39v3c0 8 6 12 15 12s15-4 15-12v-3" stroke="#f2b134" strokeWidth="4" />
      <path d="M24 46q4-3 8 0t8 0" stroke="#fff" strokeWidth="2" />
    </svg>
  );
}

function Picture({ entry, alt = '' }) {
  const Icon = TYPES[entry.type][0];
  return entry.image
    ? <img className="thumb" src={`./images/${entry.image}`} alt={alt} loading="lazy" />
    : <span className="thumb empty"><Icon size={44} aria-hidden="true" /></span>;
}

function TypeLabel({ type }) {
  const Icon = TYPES[type][0];
  return <span className="type"><Icon size={15} aria-hidden="true" />{type}</span>;
}

function Cards({ entries }) {
  if (!entries.length) return <p>No entries found. Try another word or category.</p>;
  return (
    <div className="grid">
      {entries.map((e) => (
        <a className="card" style={{ '--tint': e.color }} key={`${e.myth}-${e.id}`} href={`#/entry/${e.myth}/${e.id}`}>
          <Picture entry={e} />
          <div className="body">
            <TypeLabel type={e.type} />
            <h3>{e.name}</h3>
            {e.pronunciation && <p className="say">{e.pronunciation}</p>}
            <p>{e.summary}</p>
          </div>
        </a>
      ))}
    </div>
  );
}

function Filterable({ entries, searchable }) {
  const [type, setType] = useState('all');
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const shown = entries.filter((e) => (type === 'all' || e.type === type) && [e.name, e.culture, e.summary, ...e.tags].join(' ').toLowerCase().includes(q));
  return (
    <>
      {searchable && (
        <label className="search"><Search size={18} aria-hidden="true" />
          <input aria-label="Search entries" placeholder="Search a name or theme" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
      )}
      <div className="row">
        <button aria-pressed={type === 'all'} onClick={() => setType('all')}><LayoutGrid size={16} />All</button>
        {Object.entries(TYPES).filter(([t]) => entries.some((e) => e.type === t)).map(([t, [Icon, label]]) => (
          <button key={t} aria-pressed={type === t} onClick={() => setType(t)}><Icon size={16} />{label}</button>
        ))}
      </div>
      <Cards entries={shown} />
    </>
  );
}

function Home({ myths, entries }) {
  const random = () => { const e = entries[Math.floor(Math.random() * entries.length)]; location.hash = `/entry/${e.myth}/${e.id}`; };
  const today = entries[Math.floor(Date.now() / 86400000) % entries.length];
  const saved = entries.filter((e) => readSaved().includes(`${e.myth}/${e.id}`));
  return (
    <>
      <h1>Old stories, by place</h1>
      <p>Choose a pin or a collection.</p>
      <button className="primary" onClick={random}><Shuffle size={16} />Random entry</button>
      <WorldMap myths={myths} />
      <h2>Myth of the day</h2>
      <Cards entries={[today]} />
      <h2>Collections</h2>
      <div className="grid">
        {myths.map((m) => {
          const Icon = PLACES[m.id][2];
          return (
            <a className="card body" key={m.id} href={`#/myth/${m.id}`} style={{ '--tint': m.color }}>
              <span className="badge"><Icon size={22} aria-hidden="true" /></span>
              <h3>{m.name}</h3>
              <p>{m.overview}</p>
              <small>{m.region}, {entries.filter((e) => e.myth === m.id).length} entries</small>
            </a>
          );
        })}
      </div>
      {saved.length > 0 && <><h2>Saved entries</h2><Cards entries={saved} /></>}
    </>
  );
}

function Entry({ entry, entries }) {
  const linked = entries.filter((e) => e.myth === entry.myth && entry.related?.includes(e.id));
  const related = entries.filter((e) => e !== entry && !linked.includes(e) && e.tags.some((t) => entry.tags.includes(t))).slice(0, 4);
  const speak = () => {
    speechSynthesis.cancel();
    speechSynthesis.speak(new SpeechSynthesisUtterance(entry.pronunciation.replaceAll('-', ' ').toLowerCase()));
  };
  return (
    <article>
      <a className="button" href={`#/myth/${entry.myth}`}><ArrowLeft size={16} />Back</a>
      <div className="entry">
        <figure>
          <Picture entry={entry} alt={entry.name} />
          {entry.image && <figcaption>{entry.imageCredit}. <a href={entry.imageSource}>Source</a></figcaption>}
        </figure>
        <div>
          <h1>{entry.name}</h1>
          <p><TypeLabel type={entry.type} /> · {entry.culture}</p>
          {entry.pronunciation && (
            <p className="row"><span className="say">{entry.pronunciation}</span>
              {'speechSynthesis' in window && <button onClick={speak}><Volume2 size={16} />Listen</button>}
            </p>
          )}
          <SaveButton key={`${entry.myth}/${entry.id}`} id={`${entry.myth}/${entry.id}`} />
          <p className="lead">{entry.summary}</p>
          <p>{entry.description}</p>
          <p><b>Themes:</b> {entry.tags.join(', ')}</p>
          <h3>Sources</h3>
          <ul>{entry.sources.map((s) => <li key={s}>{s}</li>)}</ul>
          <EditForm key={`${entry.myth}/${entry.id}`} entry={entry} />
          <ReportButton key={`report-${entry.myth}/${entry.id}`} entry={entry} />
        </div>
      </div>
      {linked.length > 0 && <><h2>Connected</h2><Cards entries={linked} /></>}
      {related.length > 0 && <><h2>Shares a theme</h2><Cards entries={related} /></>}
    </article>
  );
}

function About() {
  return (
    <article>
      <h1>About Myth Understood</h1>
      <p>A student project that gathers short introductions to mythologies and sacred traditions from different places.</p>
      <h2>Reading with care</h2>
      <p>Stories change between communities and tellers, so an entry is one introduction and not the official version. Several of these traditions are living religions.</p>
      <h2>Pronunciation</h2>
      <p>The spellings are approximate English guides. The Listen button uses your device's voice, which may get names wrong.</p>
      <h2>Community guidelines</h2>
      <ul>
        <li>Respect living religions and the people who practise them.</li>
        <li>Cite a source you have checked, and write in your own words.</li>
        <li>Say when tellings differ instead of declaring one correct.</li>
        <li>Upload or suggest nothing hateful, sexual or misleading.</li>
        <li>Disagree with the claim, not the person.</li>
      </ul>
      <p>Use the Report button on an entry to flag a problem. Moderators may reject edits that break these rules.</p>
      <h2>Contribute</h2>
      <p>Sign in to suggest an edit with a source. Others review it before a moderator publishes it.</p>
      <h2>Open data</h2>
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
      const myths = (await get('index')).map((m) => ({ ...m, color: COLORS[m.id] }));
      const lists = await Promise.all(myths.map((m) => get(m.id)));
      const res = supabase ? await supabase.from('entries').select('myth, data') : {};
      const entries = lists.flatMap((list, i) => {
        const mine = (res.data ?? []).filter((r) => r.myth === myths[i].id).map((r) => r.data);
        const added = mine.filter((d) => !list.some((e) => e.id === d.id));
        return [...list.map((e) => ({ ...e, ...mine.find((d) => d.id === e.id) })), ...added]
          .map((e) => ({ ...e, myth: myths[i].id, color: myths[i].color }));
      });
      setData({ myths, entries });
    };
    load().catch(() => setError(true));
  }, []);

  let view = <p>{error ? 'Could not load the entries. Refresh to try again.' : 'Loading...'}</p>;
  if (page === 'about') view = <About />;
  else if (data) {
    const myth = data.myths.find((m) => m.id === a);
    const entry = data.entries.find((e) => e.myth === a && e.id === b);
    if (page === 'explore') view = <><h1>Explore</h1><p>Search all collections or pick a category.</p><Filterable searchable entries={data.entries} /></>;
    else if (page === 'compare') view = <Compare entries={data.entries} />;
    else if (page === 'add') view = <AddEntry myths={data.myths} />;
    else if (page === 'review') view = <Review entries={data.entries} />;
    else if (page === 'myth' && myth) view = <><a className="button" href="#/"><ArrowLeft size={16} />Back</a><h1>{myth.name}</h1><p>{myth.overview}</p><Filterable key={myth.id} entries={data.entries.filter((e) => e.myth === myth.id)} /></>;
    else if (page === 'entry' && entry) view = <Entry entry={entry} entries={data.entries} />;
    else view = <Home {...data} />;
  }

  return (
    <>
      <header>
        <a className="brand" href="#/"><Logo />Myth Understood</a>
        <nav>
          {[['', 'Home', House], ['explore', 'Explore', Compass], ['compare', 'Compare', Columns2], ['add', 'Add', CirclePlus], ['review', 'Review', CheckCheck], ['about', 'About', Info]].map(([to, label, Icon]) => (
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
