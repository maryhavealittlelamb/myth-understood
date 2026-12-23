import { readFileSync } from 'node:fs';

const read = (name) => JSON.parse(readFileSync(`public/api/${name}.json`, 'utf8'));
const types = ['deity', 'creature', 'hero', 'story', 'place', 'artifact'];
const errors = [];
let count = 0;

for (const myth of read('index')) {
  const seen = new Set();
  for (const e of read(myth.id)) {
    count++;
    const where = `${myth.id}/${e.id}`;
    for (const key of ['id', 'name', 'culture', 'type', 'summary', 'description'])
      if (!e[key]) errors.push(`${where}: missing ${key}`);
    for (const key of ['tags', 'sources'])
      if (!Array.isArray(e[key]) || !e[key].length) errors.push(`${where}: ${key} must not be empty`);
    if (!types.includes(e.type)) errors.push(`${where}: type must be one of ${types.join(', ')}`);
    if (seen.has(e.id)) errors.push(`${where}: duplicate id`);
    seen.add(e.id);
  }
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`${count} entries OK`);
