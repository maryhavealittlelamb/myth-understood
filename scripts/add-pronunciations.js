import { readFileSync, writeFileSync } from 'node:fs';

const guide = {
  ra: 'RAH', isis: 'EYE-sis', anubis: 'uh-NOO-bis', ammit: 'AH-mit', 'osiris-myth': 'oh-SIGH-ris', duat: 'DOO-aht',
  quetzalcoatl: 'ket-sahl-KOH-ahtl', huitzilopochtli: 'weet-see-loh-POCH-tlee', tlaloc: 'TLAH-lohk', ahuizotl: 'ah-WEE-sohtl', 'five-suns': 'five suns', mictlan: 'MEEK-tlahn',
  brigid: 'BRIJ-id', 'cu-chulainn': 'koo KHULL-in', banshee: 'BAN-shee', rhiannon: 'hree-AN-on', blodeuwedd: 'bloh-DAY-weth', 'cauldron-of-rebirth': 'KAWL-dron of rebirth',
  ganesha: 'guh-NAY-shuh', saraswati: 'suh-RUS-wuh-tee', garuda: 'guh-ROO-duh', hanuman: 'HUH-noo-mahn', 'churning-of-the-ocean': 'suh-MOO-druh MUN-thuh-nuh', 'mount-meru': 'MAY-roo',
  olodumare: 'oh-loh-doo-MAH-reh', ogun: 'OH-goon', oshun: 'OH-shoon', shango: 'SHAHN-goh', 'creation-of-land': 'EE-leh EE-feh', 'opon-ifa': 'OH-pohn EE-fah',
  bathala: 'bat-HAH-lah', magbabaya: 'mag-bah-BAH-yah', minokawa: 'mee-noh-KAH-wah', bakunawa: 'bah-koo-NAH-wah', 'lam-ang': 'lahm-AHNG', 'malakas-maganda': 'mah-lah-KAHS, mah-gahn-DAH',
  zeus: 'ZOOS', athena: 'uh-THEE-nuh', medusa: 'meh-DOO-suh', heracles: 'HAIR-uh-kleez', persephone: 'per-SEF-uh-nee', 'underworld-hades': 'HAY-deez',
  odin: 'OH-din', freyja: 'FRAY-ah', fenrir: 'FEN-reer', 'thor-giants': 'THOR', mjolnir: 'MYOL-neer', ragnarok: 'RAHG-nuh-rok',
  amaterasu: 'ah-mah-teh-RAH-soo', inari: 'ee-NAH-ree', kappa: 'KAHP-pah', 'yamata-no-orochi': 'yah-mah-tah noh oh-ROH-chee', kusanagi: 'koo-sah-NAH-gee', 'izanagi-izanami': 'ee-zah-NAH-gee, ee-zah-NAH-mee',
};

for (const m of JSON.parse(readFileSync('public/api/index.json', 'utf8'))) {
  const path = `public/api/${m.id}.json`;
  const list = JSON.parse(readFileSync(path, 'utf8'));
  for (const e of list) if (guide[e.id]) e.pronunciation = guide[e.id];
  writeFileSync(path, JSON.stringify(list, null, 2) + '\n');
}
console.log('Pronunciations added');
