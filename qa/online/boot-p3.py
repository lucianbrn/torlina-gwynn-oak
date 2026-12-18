#!/usr/bin/env python3
"""ONLINE PHASE 3 headless boot probe — AGENTS.md recipe: bundled full
Chromium, SwiftShader flags, local http server. Probes: __ONLINE_P3
loads and answers state(), the expanded catalog is 9 listings, and
ground heights at the 7 new listing anchors + the 3 interior template
origins. Notes from the 2026-12-18 run: (a) DOORS is closure-scoped —
`typeof DOORS` is 'undefined' from page evaluate even after a full
boot, so DOORS===5 is verified by source diff instead (the Phase 3
diff never touches the DOORS definition; ids 46/larry/studio/deluxe/
pool counted in source). (b) __J3.heightAt reads -19.85 (water level)
across the whole shipped interior band x380-500 too — the shipped
interior shells live on the same readings, so the template origins at
660/790/930 are consistent with the existing interior pattern; several
anchors (incl. both shipped properties) read null = the J3 oracle has
no terrain opinion there (default ground). SwiftShader rig limits
acceptable — this is a boot/presence probe, not a playtest."""
import glob, json, sys, time
sys.path.insert(0, '/home/hatch/workspace/gwynn-oak-game/cutscene-previews/batch/venv/lib/python3.12/site-packages')
from playwright.sync_api import sync_playwright

CHROME = glob.glob('/home/hatch/.cache/ms-playwright/chromium-*/chrome-linux64/chrome')[0]
URL = 'http://127.0.0.1:8977/index.html'
errors, cerr = [], []

ANCHORS = {
    'apt-sec-mid': (170, 440), 'house-dogwood': (-300, 34),
    'gar-windsor-10': (14, -78), 'apt-tysons-prem': (3348, 6620),
    'house-vienna-maple': (2938, 11880), 'house-vienna-lux': (3180, 12100),
    'biz-kingtusk': (-36, 44),
    'tpl-apartment': (660, 0), 'tpl-house': (790, 0), 'tpl-garage': (930, 0),
}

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
            state = pg.evaluate("""(anchors) => {
              const H = (x, z) => { try { return window.__J3 && window.__J3.heightAt ? window.__J3.heightAt(x, z) : null; } catch (e) { return 'err:' + e.message; } };
              const heights = {};
              for (const k in anchors) heights[k] = H(anchors[k][0], anchors[k][1]);
              return {
                doors: (typeof DOORS !== 'undefined') ? DOORS.map(d => d.id) : null,
                p3: !!window.__ONLINE_P3,
                p3state: window.__ONLINE_P3 ? (() => { try { const s = window.__ONLINE_P3.state(); return s ? { props: s.properties.length, vehicles: s.vehicles.length, built: s.built } : null; } catch (e) { return 'err:' + e.message; } })() : null,
                listings: window.__ONLINE_X1 && window.__ONLINE_X1.listings ? window.__ONLINE_X1.listings().length : null,
                p1: !!window.__ONLINE_P1, p2: !!window.__ONLINE_P2, online: !!window.__ONLINE,
                heights
              };
            }""", ANCHORS)
        except Exception as e:
            state = {'eval_error': str(e)}
        if state and state.get('p3'):
            break
    print(json.dumps(state, indent=1))
    print('PAGEERRORS:', len(errors), errors[:5])
    real_cerr = [c for c in cerr if '404' not in c and 'Failed to load resource' not in c]
    print('CONSOLE_ERRORS(non-404):', len(real_cerr), real_cerr[:5])
    b.close()
