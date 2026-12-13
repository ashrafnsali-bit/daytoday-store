const fs = require('fs');
const path = require('path');

const SHORTCODES = [
  // Reels
  "Db_nNhVo3Os", "DbbiwMbovNt", "DbQJCY7o7dD", "DbQI1RKojXM", "DbEFVt4IsNP",
  "DbAfswyI0Vv", "Da8g_81IlHg", "DaNXyfmo0or", "DaLa97CI8B6", "DZ0bJoxIadk",
  "DZvtr-1IGnn", "DZVy0eboNPO", "DZDmDczIVqg", "DYRS6Fpo0XH", "DYRSoO1IlE-",
  "DVfASpPCGox", "DTiezhoCC6T", "DSDQ25NCA-0", "DRri6IICCim", "Dg2ioY6ICiV",
  "Dgxr8WmIpJK", "DgavdFBoVgo", "DbABAG6NQzw", "DfptD3_Nfbz", "Dfe-8LVo2ao",
  "Dfc2tEZNvjQ", "Dfc2azxthp2", "DfWlB LIL_7", "DfWlBLIL_7", "DfRZewLtqFN",
  "DfAvAndtCwq",
  // Posts
  "Db0gdcBCJs4", "Db0gQRyiANp", "Dbbj2Mgo2gb", "DbQIsDqiJvC", "DbQIeZ5CHvT",
  "DbQIOlziFIb", "DZN6LObopb6", "DZN55xlIMmB", "DZN5qpdoXPg", "DYRTkgboiG3",
  "DYRTgozIyQ_", "DYRTI_BIf8m", "DYRQFLrIwYi", "DYRP-bYonVj", "DYRPxgGIcsM",
  "DTTDJI4CCML", "DTS__E4CHk5", "DSnq5hiiL1-", "DSnq06qiDoI", "DSnqoc1CFUa"
].map((s) => s.replace(/\s/g, ""));

const OUTDIR = path.join(__dirname, 'store', 'assets', 'img');
fs.mkdirSync(OUTDIR, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchJson(url) {
  const r = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
  if (!r.ok) return null;
  return r.json();
}

async function getThumb(shortcode) {
  const urls = [
    `https://www.instagram.com/api/v1/oembed?url=https://www.instagram.com/reel/${shortcode}/`,
    `https://www.instagram.com/api/v1/oembed?url=https://www.instagram.com/p/${shortcode}/`
  ];
  for (const u of urls) {
    try {
      const j = await fetchJson(u);
      if (j && j.thumbnail_url) return j.thumbnail_url;
    } catch (e) { /* try next */ }
  }
  return null;
}

async function main() {
  const results = {};
  for (const sc of SHORTCODES) {
    const thumb = await getThumb(sc);
    if (!thumb) { console.log('NOIMG', sc); continue; }
    try {
      const r = await fetch(thumb, { headers: { 'User-Agent': 'Mozilla/5.0' } });
      if (!r.ok) { console.log('DLFAIL', sc, r.status); continue; }
      const buf = Buffer.from(await r.arrayBuffer());
      const file = path.join(OUTDIR, sc + '.jpg');
      fs.writeFileSync(file, buf);
      results[sc] = file;
      console.log('OK', sc, buf.length);
    } catch (e) {
      console.log('ERR', sc, e.message);
    }
    await sleep(300);
  }
  fs.writeFileSync(path.join(OUTDIR, 'map.json'), JSON.stringify(results, null, 2));
  console.log('done', Object.keys(results).length);
}
main();
