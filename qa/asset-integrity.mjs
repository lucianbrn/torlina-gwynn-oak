// Asset-integrity check (daily sweep 2026-12-16): every image/audio/font path
// referenced by the phone/boot/music data files must exist on disk.
// Run from the repo root:  node qa/asset-integrity.mjs
// Exit 1 lists every missing reference. This is the check that would have
// caught the missing loading cards (2026-12-16) and the missing Yellowtail
// font before they shipped as live 404s.
import { readFileSync, existsSync } from 'node:fs';

const refs = new Set();
const addFrom = (file, base = '') => {
  const text = readFileSync(file, 'utf8');
  for (const m of text.matchAll(/assets\/[A-Za-z0-9_./-]+\.(?:webp|png|jpg|jpeg|mp3|ogg|woff2|json|wasm)/g))
    refs.add(m[0]);
  return text;
};

// cards.json entries are bare filenames under assets/boot/loading/
const cards = JSON.parse(readFileSync('assets/boot/loading/cards.json', 'utf8'));
for (const c of cards) if (c && c.file) refs.add('assets/boot/loading/' + c.file);

addFrom('assets/ui/snapmatic/feed.json');
addFrom('assets/ui/snapmatic/profiles.json');
const playlists = JSON.parse(readFileSync('assets/music/playlists.json', 'utf8'));
const pbase = playlists.base || 'assets/music/';
for (const group of ['playlists', 'stations'])
  for (const st of playlists[group] || []) {
    for (const k of ['art', 'cover']) if (st[k]) refs.add(st[k]);
    for (const t of st.tracks || []) {
      if (!t.file) continue;
      refs.add(t.file.startsWith('assets/') ? t.file : pbase + (st.dir || 'tracks') + '/' + t.file);
    }
  }
const voice = JSON.parse(readFileSync('assets/audio/voice/manifest.json', 'utf8'));
for (const lines of Object.values(voice))
  if (Array.isArray(lines)) for (const l of lines) if (l.file) refs.add(l.file);

// fonts.css url()s resolve relative to the stylesheet
const css = readFileSync('assets/load/fonts/fonts.css', 'utf8');
for (const m of css.matchAll(/url\(([^)]+)\)/g))
  refs.add('assets/load/fonts/' + m[1].replace(/['"]/g, ''));

// audio manifest: ALL groups are checked (daily sweep 2026-12-17). Ids in
// KNOWN_AUDIO_DEBT still point at never-produced catalog files (speech,
// animal and specialty recordings that cannot be remapped or synthesized
// honestly); they are reported as debt, not failures. Any NEW missing file
// outside that list fails the check.
const KNOWN_AUDIO_DEBT = new Set(["bus.announce", "cat.hiss", "cat.meow", "cat.purr", "pol.air_callout", "pol.dispatch", "pol.dispatch_part.calltype", "pol.dispatch_part.desc", "pol.dispatch_part.dir", "pol.dispatch_part.street", "pol.megaphone", "pol.radio", "pol.shout"]);
const audioMan = JSON.parse(readFileSync('assets/audio/manifest.json', 'utf8'));
const debtRefs = new Set();
for (const [id, d] of Object.entries(audioMan.sounds || {}))
  for (const f of d.files || []) {
    if (KNOWN_AUDIO_DEBT.has(id)) debtRefs.add('assets/audio/' + f);
    else refs.add('assets/audio/' + f);
  }
const debtMissing = [...debtRefs].filter((r) => !existsSync(r.split('?')[0]));
console.log('known audio debt refs still missing: ' + debtMissing.length + ' (tracked, not failing)');

const missing = [...refs].filter((r) => !existsSync(r.split('?')[0]));
console.log(`asset-integrity: ${refs.size} refs, ${missing.length} missing`);
for (const m of missing) console.log(' MISSING', m);
let __fail = missing.length ? 1 : 0; // SWEEP 2026-12-19: was process.exit() — extensions below must run first

// --- SWEEP 2026-12-19 extensions ---
// (a) index.html + int46.js asset refs, LOD-manifest aware: a ref is satisfied
//     by the file itself OR by an asset-manifest entry whose lod files exist
//     (the LOD loader redirects e.g. mix/brandi.glb -> brandi.lod0.glb).
const lodMan = JSON.parse(readFileSync('assets/asset-manifest.json', 'utf8'));
const lodEntries = Object.assign({}, lodMan.models || {}, lodMan.textures || {}, lodMan.orm || {});
const lodOk = (p) => {
  const e = lodEntries[p];
  if (!e) return false;
  const files = Array.isArray(e) ? e : (e.files || e.lods || []);
  return files.length > 0 && files.every((f) => existsSync(f));
};
const codeRefs = new Set();
for (const f of ['index.html', 'assets/int46/int46.js'])
  for (const m of readFileSync(f, 'utf8').matchAll(/assets\/[A-Za-z0-9_./-]+\.(?:webp|png|jpg|jpeg|mp3|ogg|woff2|json|wasm|glb|mp4)/g))
    codeRefs.add(m[0]);
const codeMissing = [...codeRefs].filter((r) => !existsSync(r.split('?')[0]) && !lodOk(r.split('?')[0]));
console.log(`code refs (index.html + int46.js): ${codeRefs.size}, missing: ${codeMissing.length}`);
for (const m of codeMissing) console.log(' MISSING(code)', m);

// (b) webmanifest icons
const wm = JSON.parse(readFileSync('app.webmanifest', 'utf8'));
const wmMissing = (wm.icons || []).map((i) => i.src).filter((s) => !existsSync(s));
console.log(`webmanifest icons: ${(wm.icons || []).length}, missing: ${wmMissing.length}`);
for (const m of wmMissing) console.log(' MISSING(icon)', m);

// (c) mp3 twins: the audio runtime falls back to the .mp3 twin of every .ogg on
//     ogg-incapable browsers (Safari/iOS). Every manifest .ogg that exists must
//     have its twin (explicit alt or derived) on disk; debt ids exempt.
const twinMissing = [];
for (const [id, d] of Object.entries(audioMan.sounds || {})) {
  if (KNOWN_AUDIO_DEBT.has(id)) continue;
  const alt = d.alt || {};
  for (const f of d.files || []) {
    if (!f.endsWith('.ogg')) continue;
    const twin = alt[f] || f.replace(/\.ogg$/i, '.mp3');
    if (existsSync('assets/audio/' + f) && !existsSync('assets/audio/' + twin)) twinMissing.push(id + ' -> ' + twin);
  }
}
console.log(`mp3 twins: missing ${twinMissing.length}`);
for (const m of twinMissing) console.log(' MISSING(twin)', m);

if (codeMissing.length || wmMissing.length || twinMissing.length) __fail = 1;
process.exit(__fail);
