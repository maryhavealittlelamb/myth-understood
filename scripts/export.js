import { readFileSync, writeFileSync } from 'node:fs';
import { SUPABASE_URL, SUPABASE_KEY } from '../src/config.js';

const res = await fetch(`${SUPABASE_URL}/rest/v1/entries?select=myth,data&order=position`, { headers: { apikey: SUPABASE_KEY } });
if (!res.ok) throw new Error(await res.text());
const rows = await res.json();

for (const myth of new Set(rows.map((r) => r.myth))) {
  const path = `public/api/${myth}.json`;
  const list = JSON.parse(readFileSync(path, 'utf8'));
  const mine = rows.filter((r) => r.myth === myth).map((r) => r.data);
  const merged = list.map((e) => ({ ...e, ...mine.find((d) => d.id === e.id) }));
  const added = mine.filter((d) => !list.some((e) => e.id === d.id));
  writeFileSync(path, JSON.stringify([...merged, ...added], null, 2) + '\n');
}
