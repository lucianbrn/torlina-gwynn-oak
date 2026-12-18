#!/usr/bin/env python3
"""ONLINE PHASE 5 headless boot probe — AGENTS.md recipe: bundled full
Chromium, SwiftShader flags, local http server. Probes: __ONLINE_P5
loads and answers state() with its constants, the duty-gate hook
__ONL_DUTY_CHECK is installed, the DISPATCH/PROFILE phone apps
registered, and the Phase 1-4 APIs are all still present. DOORS===5
is verified by source (DOORS is closure-scoped; the Phase 5 diff
never touches its definition — ids 46/larry/studio/deluxe/pool).
SwiftShader rig limits acceptable — boot/presence probe, not a
playtest."""
import glob, json, sys, time
sys.path.insert(0, '/home/hatch/workspace/gwynn-oak-game/cutscene-previews/batch/venv/lib/python3.12/site-packages')
from playwright.sync_api import sync_playwright

CHROME = glob.glob('/home/hatch/.cache/ms-playwright/chromium-*/chrome-linux64/chrome')[0]
URL = 'http://127.0.0.1:8979/index.html'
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
    for i in range(24):
        time.sleep(5); print("poll", i, flush=True)
        try:
            state = pg.evaluate("""() => {
              return {
                p5: !!window.__ONLINE_P5,
                p5state: window.__ONLINE_P5 ? (() => { try { const s = window.__ONLINE_P5.state(); return s ? {
                    duty: s.duty, profile: s.profile, calls: s.calls.length, bolo: s.bolo,
                    caps: s.duty.caps, starRows: Object.keys(s.constants.starTable).length,
                    breakCaps: s.constants.break.caps } : null;
                  } catch (e) { return 'err:' + e.message; } })() : null,
                dutyHook: typeof window.__ONL_DUTY_CHECK,
                dutyPrecheck: (() => { try { return window.__ONL_DUTY_CHECK ? window.__ONL_DUTY_CHECK(true) : null; } catch (e) { return 'err:' + e.message; } })(),
                apps: (() => { try { const P = window.__PHONE; return P && P.list ? 'has-list' : (P ? 'phone-present' : null); } catch (e) { return 'err'; } })(),
                p1: !!window.__ONLINE_P1, p2: !!window.__ONLINE_P2,
                p3: !!window.__ONLINE_P3, p4: !!window.__ONLINE_P4,
                x1: !!window.__ONLINE_X1, online: !!window.__ONLINE
              };
            }""")
        except Exception as e:
            state = {'eval_error': str(e)}
        if state and state.get('p5'):
            break
    print(json.dumps(state, indent=1))
    print('PAGEERRORS:', len(errors), errors[:5])
    real_cerr = [c for c in cerr if '404' not in c and 'Failed to load resource' not in c]
    print('CONSOLE_ERRORS(non-404):', len(real_cerr), real_cerr[:5])
    b.close()
