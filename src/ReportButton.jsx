import { useState } from 'react';
import { Flag, Send, X } from 'lucide-react';
import { supabase, useUserId } from './Account.jsx';

export default function ReportButton({ entry }) {
  const userId = useUserId();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [message, setMessage] = useState('');
  if (!supabase) return null;

  const submit = async (ev) => {
    ev.preventDefault();
    const { error } = await supabase.from('reports').insert({ myth: entry.myth, entry_id: entry.id, reason: reason.trim() });
    if (error) return setMessage(error.message);
    setReason('');
    setOpen(false);
    setMessage('Thank you. A moderator will look at it.');
  };

  return (
    <section>
      <button onClick={() => { setOpen(!open); setMessage(''); }}>{open ? <><X size={16} />Cancel</> : <><Flag size={16} />Report</>}</button>
      {open && (userId ? (
        <form className="edit" onSubmit={submit}>
          <label>What is wrong or disrespectful?
            <textarea rows="3" required minLength="10" maxLength="1000" value={reason} onChange={(e) => setReason(e.target.value)} />
          </label>
          <button className="primary"><Send size={16} />Send report</button>
        </form>
      ) : <p>Sign in to send a report.</p>)}
      <p role="status">{message}</p>
    </section>
  );
}
