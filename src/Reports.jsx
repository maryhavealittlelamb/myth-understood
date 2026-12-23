import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import { supabase } from './Account.jsx';

export default function Reports({ entries }) {
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');

  const load = async () => {
    const res = await supabase.from('reports').select('*').eq('status', 'open').order('created_at');
    if (res.error) return setError(res.error.message);
    setItems(res.data);
  };
  useEffect(() => { load(); }, []);

  const resolve = async (id) => {
    const res = await supabase.from('reports').update({ status: 'resolved' }).eq('id', id);
    if (res.error) return setError(res.error.message);
    load();
  };

  return (
    <section>
      <h2>Reports</h2>
      {error && <p>{error}</p>}
      {!error && !items.length && <p>No open reports.</p>}
      {items.map((r) => {
        const entry = entries.find((e) => e.myth === r.myth && e.id === r.entry_id);
        return (
          <article className="panel" key={r.id}>
            <h3><a href={`#/entry/${r.myth}/${r.entry_id}`}>{entry?.name ?? r.entry_id}</a></h3>
            <p>{r.reason}</p>
            <button onClick={() => resolve(r.id)}><Check size={16} />Mark resolved</button>
          </article>
        );
      })}
    </section>
  );
}
