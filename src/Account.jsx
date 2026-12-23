import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

export const supabase = createClient('https://qiecnvijrhwdjqxeanqd.supabase.co', 'sb_publishable_wv2bjHsMn5QNpB2_LUbUdw_c1aZsRVF');

export default function Account() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, session) =>
      setUser(session?.user ?? null));
    return () => data.subscription.unsubscribe();
  }, []);

  if (!user) {
    return (
      <button onClick={() => supabase.auth.signInWithOAuth({
        provider: 'github',
        options: { redirectTo: location.origin + location.pathname },
      })}>Sign in with GitHub</button>
    );
  }
  return <button onClick={() => supabase.auth.signOut()}>Sign out ({user.user_metadata.user_name})</button>;
}