import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { LogIn, LogOut } from 'lucide-react';
import { SUPABASE_URL, SUPABASE_KEY } from './config.js';

export const supabase = SUPABASE_URL ? createClient(SUPABASE_URL, SUPABASE_KEY) : null;

export function useUserId() {
  const [id, setId] = useState(null);
  useEffect(() => {
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setId(s?.user.id ?? null));
    return () => data.subscription.unsubscribe();
  }, []);
  return id;
}

export default function Account() {
  const id = useUserId();
  if (!supabase) return null;
  return id ? (
    <button onClick={() => supabase.auth.signOut()}><LogOut size={16} />Sign out</button>
  ) : (
    <button onClick={() => supabase.auth.signInWithOAuth({ provider: 'github', options: { redirectTo: location.origin + location.pathname } })}><LogIn size={16} />Sign in</button>
  );
}
