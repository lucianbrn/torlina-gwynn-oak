#!/usr/bin/env python3
"""GEO PHASE 5 headless boot probe — AGENTS.md recipe: bundled full Chromium,
SwiftShader flags, local http server. Probes the G5 state in-engine: the
stacked-surface oracle at both crossings, clamp on the new stub decks,
DOORS, and the prior phases' probes (regression surface)."""
import glob, json, sys, time
sys.path.insert(0, '/home/hatch/workspace/gwynn-oak-game/cutscene-previews/batch/venv/lib/python3.12/site-packages')
from playwright.sync_api import sync_playwright

CHROME = glob.glob('/home/hatch/.cache/ms-playwright/chromium-*/chrome-linux64/chrome')[0]
URL = 'http://127.0.0.1:8974/index.html'
errors, cerr = [], []

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=CHROME, args=[
        '--no-sandbox', '--disable-dev-shm-usage', '--use-angle=swiftshader',
        '--enable-unsafe-swiftshader', '--disable-gpu-sandbox', '--mute-audio'])
    pg = b.new_page()
    pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.on('console', lambda m: cerr.append(m.text) if m.type == 'error' else None)
    pg.goto(URL, wait_until='commit', timeout=120000)
    state = None
    for i in range(30):
        time.sleep(5)
        try:
            state = pg.evaluate("""() => ({
              geo5: window.__GEO5 ? {hw: window.__GEO5.hw(), he: window.__GEO5.he(),
                bridgeAt110: window.__GEO5.bridgeH(110),
                tagged: window.__GEO5.tagged, rects: window.__GEO5.rects,
                meshes: window.__GEO5.meshes, err: window.__GEO5.err} : null,
              g5g_err: window.__GEO5G ? window.__GEO5G.err : 'no __GEO5G',
              h_bridge_rider: window.__GEO5 ? window.__GEO5.heightAt(110, 452, 2.3) : null,
              h_bridge_lowrider: window.__GEO5 ? window.__GEO5.heightAt(110, 452, -7) : null,
              h_bridge_legacy: window.__GEO5 ? window.__GEO5.heightAt(110, 452) : null,
              h_bulbW: window.__GEO5 ? window.__GEO5.heightAt(52, 452, 2.3) : null,
              d_trench: window.__GEO5 ? window.__GEO5.deckAt(1200, 7450, -13) : null,
              d_beltway: window.__GEO5 ? window.__GEO5.deckAt(1200, 7450, -4) : null,
              d_i95s_mid: window.__GEO5 ? window.__GEO5.deckAt(1200, 7600, -4) : null,
              d_i495w_mid: window.__GEO5 ? window.__GEO5.deckAt(1100, 7450, -4) : null,
              clamp_stub: window.__J3 ? window.__J3.clamp(1200, 7600) : null,
              clamp_wstub: window.__J3 ? window.__J3.clamp(1000, 7450) : null,
              clamp_legacy: window.__J3 ? window.__J3.clamp(110, 452) : null,
              doors: (typeof DOORS !== 'undefined') ? DOORS.map(d => d.id) : null,
              j3err: window.__J3ERR || null,
              geo4_route: window.__GEO4 ? (window.__GEO4.routeTysonsVienna || null) : null,
              geo1_len: window.__GEO1 ? (window.__GEO1.len || null) : null,
              missions: !!window.__MISSIONS, online: !!window.__ONLINE, wanted2: !!window.__WANTED2
            })""")
        except Exception as e:
            state = {'eval_error': str(e)}
        if state and state.get('geo5'):
            break
    print(json.dumps(state, indent=1))
    print('PAGEERRORS:', len(errors), errors[:5])
    real_cerr = [c for c in cerr if '404' not in c and 'Failed to load resource' not in c]
    print('CONSOLE_ERRORS(non-404):', len(real_cerr), real_cerr[:5])
    b.close()
