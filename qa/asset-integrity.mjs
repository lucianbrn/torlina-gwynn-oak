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
const KNOWN_AUDIO_DEBT = new Set(["act.atm", "act.bottle", "act.fence", "act.lighter", "act.mailbox", "act.trash_toss", "amb.puddle_splash", "bus.air_brake", "bus.announce", "bus.pullaway", "car.cooling_tick", "car.hotwire", "car.rev", "car.scrape", "car.window", "car.wipers", "cat.hiss", "cat.meow", "cat.purr", "inc.jumpstart", "inc.pkg_grab", "inc.power_down", "inc.power_up", "int.fridge_door", "int.heat_tick", "int.light_switch", "int.microwave", "int.microwave_door", "int.sink", "int.toilet", "maint.tools", "moving.truck", "npc.bags_carry", "npc.grill", "npc.smoker", "pol.air_callout", "pol.cuffs", "pol.dispatch", "pol.dispatch_part.calltype", "pol.dispatch_part.desc", "pol.dispatch_part.dir", "pol.dispatch_part.street", "pol.helicopter", "pol.helicopter_flyby", "pol.k9", "pol.megaphone", "pol.radio", "pol.shout", "pol.tackle", "schoolbus.air_brake", "tow.winch", "traffic.passby", "traffic.passby_wet", "trash.lift", "trash.truck_pass", "van.rollup"]);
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
process.exit(missing.length ? 1 : 0);
