import { useState } from 'react';
import { Pencil, X, Send } from 'lucide-react';
import { supabase } from './Account.jsx';

export default function EditForm({ entry }) {
  const [open, setOpen] = useState(false);
  const [summary, setSummary] = useState(entry.summary);
  const [description, setDescription] = useState(entry.description);
  const [source, setSource] = useState('');
  const [message, setMessage] = useState('');
  if (!supabase) return null;

  const submit = async (ev) => {
    ev.preventDefault();
    const { data } = await supabase.auth.getSession();
    if (!data.session) return setMessage('Sign in with GitHub first.');
    const changes = {};
    if (summary.trim() !== entry.summary) changes.summary = summary.trim();
    if (description.trim() !== entry.description) changes.description = description.trim();
    if (!Object.keys(changes).length) return setMessage('Nothing has changed yet.');
    const { error } = await supabase.from('proposals').insert({ myth: entry.myth, entry_id: entry.id, changes, source: source.trim() });
    if (error) return setMessage(error.message);
    setMessage('Saved. Your edit is waiting for review.');
    setOpen(false);
  };

  return (
    <section>
      <button onClick={() => { setOpen(!open); setMessage(''); }}>{open ? <><X size={16} />Cancel</> : <><Pencil size={16} />Edit entry</>}</button>
      {open && (
        <form className="edit" onSubmit={submit}>
          <label>Summary<textarea rows="3" required value={summary} onChange={(e) => setSummary(e.target.value)} /></label>
          <label>Description<textarea rows="7" required value={description} onChange={(e) => setDescription(e.target.value)} /></label>
          <label>Source (author, title, page or link)<textarea rows="2" required minLength="10" value={source} onChange={(e) => setSource(e.target.value)} /></label>
          <button className="primary"><Send size={16} />Submit for review</button>
        </form>
      )}
      <p role="status">{message}</p>
    </section>
  );
}
