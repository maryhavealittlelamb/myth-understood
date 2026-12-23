import { useEffect, useState } from 'react';
import { Check, TriangleAlert, ThumbsUp, Trash2 } from 'lucide-react';
import { supabase, useUserId } from './Account.jsx';
import Reports from './Reports.jsx';

function Proposal({ item, entry, isNew, userId, isModerator, reload }) {
  const [comment, setComment] = useState('');
  const [message, setMessage] = useState('');
  const count = (v) => item.reviews.filter((r) => r.verdict === v).length;

  const review = async (verdict) => {
    if (verdict === 'needs_fix' && !comment.trim()) return setMessage('Explain what needs fixing.');
    const key = isNew ? 'submission_id' : 'proposal_id';
    const { error } = await supabase.from(isNew ? 'submission_reviews' : 'reviews').upsert(
      { [key]: item.id, reviewer: userId, verdict, comment: comment.trim() },
      { onConflict: `${key},reviewer` });
    setMessage(error ? error.message : 'Review saved.');
    if (!error) reload();
  };
  const decide = async (approve) => {
    const { error } = await supabase.rpc(isNew ? 'decide_submission' : 'decide', { p_id: item.id, p_approve: approve });
    if (error) return setMessage(error.message);
    location.reload();
  };

  return (
    <article className="panel">
      <h3>{isNew ? `New: ${item.data.name}` : entry?.name ?? item.entry_id}</h3>
      {isNew && (
        <>
          <p>{item.myth} · {item.data.type} · {item.data.culture}</p>
          {item.data.pronunciation && <p className="say">{item.data.pronunciation}</p>}
          <p>{item.data.summary}</p>
          <p>{item.data.description}</p>
          <p><b>Themes:</b> {item.data.tags.join(', ')}</p>
        </>
      )}
      {Object.entries(item.changes ?? {}).map(([field, value]) => (
        <div key={field}><p><b>Current {field}:</b> {entry?.[field]}</p><p><b>Proposed {field}:</b> {value}</p></div>
      ))}
      <p><b>Source:</b> {item.source}</p>
      <p>{count('accurate')} accurate, {count('needs_fix')} need fixing</p>
      <ul>{item.reviews.filter((r) => r.comment).map((r) => <li key={r.reviewer}>{r.comment}</li>)}</ul>
      {!userId && <p>Sign in to review.</p>}
      {userId === item.author && <p>This is your edit. Others need to check it.</p>}
      {userId && userId !== item.author && (
        <div className="edit">
          <textarea aria-label="Comment" placeholder="What did you check?" value={comment} onChange={(e) => setComment(e.target.value)} />
          <div className="row">
            <button onClick={() => review('accurate')}><Check size={16} />Accurate</button>
            <button onClick={() => review('needs_fix')}><TriangleAlert size={16} />Needs fixing</button>
          </div>
        </div>
      )}
      {isModerator && (
        <div className="row">
          <button className="primary" onClick={() => decide(true)}><ThumbsUp size={16} />Approve</button>
          <button onClick={() => decide(false)}><Trash2 size={16} />Reject</button>
        </div>
      )}
      <p role="status">{message}</p>
    </article>
  );
}

export default function Review({ entries }) {
  const userId = useUserId();
  const [items, setItems] = useState(null);
  const [isModerator, setIsModerator] = useState(false);
  const [error, setError] = useState('');
  const [added, setAdded] = useState([]);

  const load = async () => {
    if (!supabase) return setError('Add your Supabase details to src/config.js to use reviews.');
    const { data, error } = await supabase.from('proposals').select('*, reviews(*)').eq('status', 'pending').order('created_at');
    if (error) return setError(error.message);
    setItems(data);
    const res = await supabase.from('submissions').select('*, reviews:submission_reviews(*)').eq('status', 'pending').order('created_at');
    if (res.error) return setError(res.error.message);
    setAdded(res.data);
  };
  useEffect(() => { load(); }, []);
  useEffect(() => {
    if (!userId) return setIsModerator(false);
    supabase.from('profiles').select('role').eq('id', userId).single().then(({ data }) => setIsModerator(data?.role === 'moderator'));
  }, [userId]);

  return (
    <>
      <h1>Review edits</h1>
      <p>Open the source and check the claim before you vote.</p>
      {error && <p>{error}</p>}
      {items?.length === 0 && added.length === 0 && <p>Nothing is waiting.</p>}
      {added.map((item) => <Proposal key={`new-${item.id}`} isNew item={item} userId={userId} isModerator={isModerator} reload={load} />)}
      {isModerator && <Reports entries={entries} />}
      {items?.map((item) => (
        <Proposal key={item.id} item={item} userId={userId} isModerator={isModerator} reload={load}
          entry={entries.find((e) => e.myth === item.myth && e.id === item.entry_id)} />
      ))}
    </>
  );
}
