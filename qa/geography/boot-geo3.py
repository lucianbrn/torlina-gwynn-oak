#!/usr/bin/env python3
"""GEO PHASE 3 headless boot probe — AGENTS.md recipe: bundled full Chromium,
SwiftShader flags, local http server. Probes the G3 state in-engine."""
import glob, json, sys, time
sys.path.insert(0, '/home/hatch/workspace/gwynn-oak-game/cutscene-previews/batch/venv/lib/python3.12/site-packages')
from playwright.sync_api import sync_playwright

CHROME = glob.glob('/home/hatch/.cache/ms-playwright/chromium-*/chrome-linux64/chrome')[0]
URL = 'http://127.0.0.1:8973/index.html'
errors, cerr = [], []

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=CHROME, args=[
        '--no-sandbox', '--disable-dev-shm-usage', '--use-angle=swiftshader',
        '--enable-unsafe-swiftshader', '--disable-gpu-sandbox', '--mute-audio'])
    pg = b.new_page()
    pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.on('console', lambda m: cerr.append(m.text) if m.type == 'error' else None)
    pg.goto(URL, wait_until='commit', timeout=120000)
    # poll up to ~150 s for the world to come up
    state = None
    for i in range(30):
        time.sleep(5)
        try:
            state = pg.evaluate("""() => ({
              started: (typeof window.__STARTED !== 'undefined') ? window.__STARTED : (window.__BOOT ? !!window.__BOOT.started : null),
              geo3: window.__GEO3 || null,
              j3err: window.__J3ERR || null,
              h_new_island: window.__J3 ? window.__J3.heightAt(3360, 6640) : null,
              h_old_site: window.__J3 ? window.__J3.heightAt(1500, 1150) : null,
              h_i95: window.__J3 ? window.__J3.heightAt(1200, 4000) : null,
              h_conn_top: window.__J3 ? window.__J3.heightAt(3400, 6940) : null,
              h_station: window.__J3 ? window.__J3.heightAt(-1419.6, -96.4) : null,
              surf_i95: window.__J3 ? window.__J3.surfaceAt(1200, 4000) : null,
              tynf: window.__TYNF ? {lanes: window.__TYNF.lanes, parked: window.__TYNF.parked, peds: window.__TYNF.peds, npcs: window.__TYNF.npcs, props: window.__TYNF.props, err: window.__TYNF.err} : null,
              thru: (window.__THRU && window.__THRU.lanes) ? window.__THRU.lanes.length : null,
              missions: !!window.__MISSIONS, online: !!window.__ONLINE, wanted2: !!window.__WANTED2,
              tysonsVisible: null
            })""")
        except Exception as e:
            state = {'eval_error': str(e)}
        if state and state.get('geo3'):
            break
    print(json.dumps(state, indent=1))
    print('PAGEERRORS:', len(errors), errors[:5])
    real_cerr = [c for c in cerr if '404' not in c and 'Failed to load resource' not in c]
    print('CONSOLE_ERRORS(non-404):', len(real_cerr), real_cerr[:5])
    b.close()
