// Downloads freely licensed lead images from Wikipedia articles, with credits.
// Check every picture afterwards. Delete the three image fields to remove one.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const titles = {
  isis: 'Isis', 'osiris-myth': 'Osiris myth', duat: 'Duat', 'five-suns': 'Five Suns', brigid: 'Brigid', banshee: 'Banshee',
  'cauldron-of-rebirth': 'Branwen ferch Llŷr', 'churning-of-the-ocean': 'Samudra Manthana', 'mount-meru': 'Mount Meru',
  'creation-of-land': 'Ife', 'opon-ifa': 'Opon Ifá', 'malakas-maganda': 'Si Malakas at si Maganda', 'lam-ang': 'Biag ni Lam-ang',
  persephone: 'Persephone', 'underworld-hades': 'Greek underworld', 'thor-giants': 'Thor', mjolnir: 'Mjölnir', ragnarok: 'Ragnarök',
  'izanagi-izanami': 'Izanagi', kusanagi: 'Kusanagi no Tsurugi', shango: 'Shango', ogun: 'Ogun', oshun: 'Ọṣun',
};
const headers = { 'User-Agent': 'MythUnderstood/1.0 (student project)' };
const api = async (host, params) => {
  const res = await fetch(`https://${host}/w/api.php?${new URLSearchParams({ action: 'query', format: 'json', redirects: '1', ...params })}`, { headers });
  if (!res.ok) throw new Error(`${res.status} from ${host}`);
  return Object.values((await res.json()).query.pages)[0];
};
const clean = (html = '') => html.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();

mkdirSync('public/images', { recursive: true });
const missing = [];
for (const m of JSON.parse(readFileSync('public/api/index.json', 'utf8'))) {
  const path = `public/api/${m.id}.json`;
  const list = JSON.parse(readFileSync(path, 'utf8'));
  for (const e of list) {
    if (e.image) continue;
    try {
      const page = await api('en.wikipedia.org', { prop: 'pageimages', piprop: 'name', pilicense: 'free', titles: titles[e.id] ?? e.name });
      if (!page.pageimage) throw new Error('no free image');
      const file = await api('commons.wikimedia.org', { prop: 'imageinfo', iiprop: 'url|extmetadata|mime', iiurlwidth: '960', titles: `File:${page.pageimage}` });
      const info = file.imageinfo?.[0];
      const meta = info?.extmetadata ?? {};
      const license = clean(meta.LicenseShortName?.value);
      if (!/public domain|cc0|cc by/i.test(license)) throw new Error('licence not clearly free');
      const res = await fetch(info.thumburl, { headers });
      if (!res.ok) throw new Error(`download failed: ${res.status}`);
      const ext = res.headers.get('content-type')?.includes('png') ? 'png' : 'jpg';
      e.image = `${m.id}-${e.id}.${ext}`;
      writeFileSync(`public/images/${e.image}`, Buffer.from(await res.arrayBuffer()));
      e.imageCredit = `${clean(meta.Artist?.value) || 'Unknown artist'}, ${license}`;
      e.imageSource = info.descriptionurl;
      console.log('got', e.name);
    } catch (err) {
      missing.push(`${e.name} (${err.message})`);
    }
    writeFileSync(path, JSON.stringify(list, null, 2) + '\n');
    await new Promise((r) => setTimeout(r, 1000));
  }
}
console.log(missing.length ? `\nAdd these by hand:\n${missing.join('\n')}` : 'All entries have images');
