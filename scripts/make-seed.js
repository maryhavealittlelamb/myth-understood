import { readFileSync, writeFileSync } from 'node:fs';

const read = (name) => JSON.parse(readFileSync(`public/api/${name}.json`, 'utf8'));
const q = (text) => `'${text.replaceAll("'", "''")}'`;

const rows = read('index').flatMap((m) =>
  read(m.id).map((e, i) => `(${q(m.id)}, ${q(e.id)}, ${i}, ${q(JSON.stringify(e))})`));

writeFileSync('seed.sql',
  `insert into public.entries (myth, id, position, data) values\n${rows.join(',\n')}\non conflict (myth, id) do nothing;\n`);
console.log(`Wrote ${rows.length} entries to seed.sql`);