#!/usr/bin/env python3
"""GEO PHASE 3 position probe — verifies TYNF live objects sit at the RELOCATED
island (world coords ~2990..3730 / 6330..6950, ground ~ island heights), not at
the old site (which is now open water at -19.85)."""
import glob, json, sys, time
sys.path.insert(0, '/home/hatch/workspace/gwynn-oak-game/cutscene-previews/batch/venv/lib/python3.12/site-packages')
from playwright.sync_api import sync_playwright

CHROME = glob.glob('/home/hatch/.cache/ms-playwright/chromium-*/chrome-linux64/chrome')[0]
errors = []
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=CHROME, args=[
        '--no-sandbox', '--disable-dev-shm-usage', '--use-angle=swiftshader',
        '--enable-unsafe-swiftshader', '--disable-gpu-sandbox', '--mute-audio'])
    pg = b.new_page()
    pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.goto('http://127.0.0.1:8973/index.html', wait_until='commit', timeout=120000)
    out = None
    for i in range(30):
        time.sleep(5)
        try:
            out = pg.evaluate("""() => {
              var res = {peds: [], npcs: [], cars: [], camZone: null};
              if (typeof peds !== 'undefined') peds.filter(p => p.tysons).forEach(p => res.peds.push([Math.round(p.x), Math.round(p.z), Math.round(p.g.position.y * 10) / 10]));
              if (typeof npcs !== 'undefined') npcs.filter(n => n.tysons).forEach(n => res.npcs.push([Math.round(n.curX), Math.round(n.curZ), Math.round(n.g.position.y * 10) / 10]));
              if (typeof cars !== 'undefined') cars.filter(c => c && c.x > 2900 && c.x < 3800 && c.z > 6200 && c.z < 7000).forEach(c => res.cars.push([Math.round(c.x), Math.round(c.z)]));
              if (typeof WN2_ZONES !== 'undefined') { var z = WN2_ZONES.filter(z2 => z2.id === 'tysons')[0]; if (z) res.camZone = {x: z.x, z: z.z, terminal: z.terminal, cams: z.cams}; }
              res.oldSiteCars = (typeof cars !== 'undefined') ? cars.filter(c => c && c.x > 1100 && c.x < 1900 && c.z > 800 && c.z < 1500).length : null;
              return res;
            }""")
        except Exception as e:
            out = {'eval_error': str(e)}
        if out and out.get('peds') and out['peds'].length:
            break
    print(json.dumps(out, indent=1))
    print('PAGEERRORS:', len(errors), errors[:3])
    b.close()
