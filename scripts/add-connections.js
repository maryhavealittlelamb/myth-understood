import { readFileSync, writeFileSync } from 'node:fs';

// Each group is a set of entries from the same story or family.
const groups = {
  egyptian: [['isis', 'osiris-myth', 'anubis'], ['anubis', 'ammit', 'duat'], ['ra', 'duat']],
  aztec: [['huitzilopochtli', 'tlaloc'], ['quetzalcoatl', 'mictlan'], ['quetzalcoatl', 'five-suns'], ['tlaloc', 'ahuizotl']],
  hindu: [['ganesha', 'saraswati'], ['garuda', 'churning-of-the-ocean'], ['churning-of-the-ocean', 'mount-meru']],
  yoruba: [['olodumare', 'creation-of-land'], ['ogun', 'shango', 'oshun'], ['olodumare', 'opon-ifa']],
  philippine: [['minokawa', 'bakunawa'], ['bathala', 'malakas-maganda']],
  greek: [['zeus', 'athena', 'heracles'], ['athena', 'medusa'], ['persephone', 'underworld-hades', 'zeus']],
  norse: [['odin', 'fenrir', 'ragnarok'], ['thor-giants', 'mjolnir', 'ragnarok'], ['odin', 'freyja']],
  japanese: [['amaterasu', 'kusanagi', 'yamata-no-orochi'], ['amaterasu', 'izanagi-izanami']],
};

for (const [myth, sets] of Object.entries(groups)) {
  const path = `public/api/${myth}.json`;
  const list = JSON.parse(readFileSync(path, 'utf8'));
  for (const e of list) {
    const linked = new Set(sets.filter((s) => s.includes(e.id)).flat());
    linked.delete(e.id);
    if (linked.size) e.related = [...linked];
  }
  writeFileSync(path, JSON.stringify(list, null, 2) + '\n');
}
console.log('Connections added');
