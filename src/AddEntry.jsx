import { useState } from 'react';
import { Send } from 'lucide-react';
import { supabase, useUserId } from './Account.jsx';

const empty = { myth: '', type: 'deity', name: '', culture: '', pronunciation: '', summary: '', description: '', tags: '', source: '' };

export default function AddEntry({ myths }) {
  const userId = useUserId();
  const [form, setForm] = useState(empty);
  const [message, setMessage] = useState('');
  const field = (key) => ({ value: form[key], onChange: (e) => setForm({ ...form, [key]: e.target.value }) });

  const submit = async (ev) => {
    ev.preventDefault();
    const { myth, source, tags, ...rest } = form;
    const data = Object.fromEntries(Object.entries(rest).map(([k, v]) => [k, v.trim()]));
    data.tags = tags.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean);
    if (!data.pronunciation) delete data.pronunciation;
    if (!data.tags.length) return setMessage('Add at least one theme.');
    const { error } = await supabase.from('submissions').insert({ myth, data, source: source.trim() });
    if (error) return setMessage(error.message);
    setForm(empty);
    setMessage('Saved. Your entry is waiting for review.');
  };

  return (
    <>
      <h1>Add an entry</h1>
      <p>Suggest a deity, creature, hero, story, place or artifact. Others check it before a moderator publishes it.</p>
      {!userId ? <p><b>Sign in with GitHub to add an entry.</b></p> : (
        <form className="edit" onSubmit={submit}>
          <label>Mythology
            <select required {...field('myth')}>
              <option value="">Choose one</option>
              {myths.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </label>
          <label>Category
            <select {...field('type')}>
              {['deity', 'creature', 'hero', 'story', 'place', 'artifact'].map((t) => <option key={t}>{t}</option>)}
            </select>
          </label>
          <label>Name<input required maxLength="80" {...field('name')} /></label>
          <label>Culture or people<input required {...field('culture')} /></label>
          <label>Pronunciation (optional)<input {...field('pronunciation')} /></label>
          <label>Summary<textarea rows="2" required {...field('summary')} /></label>
          <label>Description<textarea rows="6" required {...field('description')} /></label>
          <label>Themes, separated by commas<input required placeholder="water, moon" {...field('tags')} /></label>
          <label>Source (author, title, page or link)<textarea rows="2" required minLength="10" {...field('source')} /></label>
          <button className="primary"><Send size={16} />Submit for review</button>
        </form>
      )}
      <p role="status">{message}</p>
    </>
  );
}
