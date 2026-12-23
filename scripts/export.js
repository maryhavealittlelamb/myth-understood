import { readFileSync, writeFileSync } from 'node:fs';
import { SUPABASE_URL, SUPABASE_KEY } from '../src/config.js';

const res = await fetch(`${SUPABASE_URL}/rest/v1/entries?select=myth,data`, { headers: { apikey: SUPABASE_KEY } });
if (!res.ok) throw new Error(await res.text());
const rows = await res.json();

for (const myth of new Set(rows.map((r) => r.myth))) {
  const path = `public/api/${myth}.json`;
  const list = JSON.parse(readFileSync(path, 'utf8'))
    .map((e) => ({ ...e, ...rows.find((r) => r.myth === myth && r.data.id === e.id)?.data }));
  writeFileSync(path, JSON.stringify(list, null, 2) + '\n');
}
