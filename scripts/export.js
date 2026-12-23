import { writeFileSync } from 'node:fs';

const res = await fetch('https://qiecnvijrhwdjqxeanqd.supabase.co/rest/v1/entries?select=myth,data&order=position',
  { headers: { apikey: 'sb_publishable_wv2bjHsMn5QNpB2_LUbUdw_c1aZsRVF' } });
if (!res.ok) throw new Error(await res.text());
const rows = await res.json();

for (const myth of new Set(rows.map((r) => r.myth))) {
  const list = rows.filter((r) => r.myth === myth).map((r) => r.data);
  writeFileSync(`public/api/${myth}.json`, JSON.stringify(list, null, 2) + '\n');
}