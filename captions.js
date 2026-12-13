const fs = require('fs');
const path = require('path');

const IMG = path.join(__dirname, 'store', 'assets', 'img');
const map = JSON.parse(fs.readFileSync(path.join(IMG, 'map.json'), 'utf8'));

const files = fs.readdirSync(IMG).filter((f) => f.endsWith('.jpg')).map((f) => f.replace(/\.jpg$/, ''));

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getCaption(sc) {
  const urls = [
    `https://www.instagram.com/api/v1/oembed?url=https://www.instagram.com/reel/${sc}/`,
    `https://www.instagram.com/api/v1/oembed?url=https://www.instagram.com/p/${sc}/`
  ];
  for (const u of urls) {
    try {
      const r = await fetch(u, { headers: { 'User-Agent': 'Mozilla/5.0' } });
      if (!r.ok) continue;
      const j = await r.json();
      if (j && j.title) return j.title;
    } catch (e) { /* next */ }
  }
  return null;
}

async function main() {
  const out = {};
  for (const sc of files) {
    const t = await getCaption(sc);
    out[sc] = t;
    console.log(sc, '=>', t ? t.slice(0, 90).replace(/\n/g, ' ') : 'NO CAPTION');
    await sleep(250);
  }
  fs.writeFileSync(path.join(__dirname, 'captions.json'), JSON.stringify(out, null, 2), 'utf8');
  console.log('done', Object.keys(out).length);
}

main();
