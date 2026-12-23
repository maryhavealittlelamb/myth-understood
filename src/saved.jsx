import { useState } from 'react';
import { Bookmark, BookmarkCheck } from 'lucide-react';

export const readSaved = () => {
  try { return JSON.parse(localStorage.getItem('saved')) || []; }
  catch { return []; }
};

export function SaveButton({ id }) {
  const [saved, setSaved] = useState(() => readSaved().includes(id));
  const toggle = () => {
    const others = readSaved().filter((x) => x !== id);
    try { localStorage.setItem('saved', JSON.stringify(saved ? others : [...others, id])); } catch {}
    setSaved(!saved);
  };
  return <button aria-pressed={saved} onClick={toggle}>{saved ? <><BookmarkCheck size={16} />Saved</> : <><Bookmark size={16} />Save</>}</button>;
}
