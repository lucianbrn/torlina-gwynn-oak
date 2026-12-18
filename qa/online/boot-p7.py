#!/usr/bin/env python3
"""ONLINE PHASE 7 headless boot probe — bundled full Chromium,
SwiftShader flags, local http server. Probes: __ONLINE_P7 loads and
answers state() with honest solo defaults (mode off, local label,
cap 4), the MULTIPLAYER phone app registers, __ONL_SESSION_LABEL is
live, and ONL.session.transport starts local-single-session. PeerJS
is NOT loaded at boot (lazy by design) — window.Peer must be absent.
DOORS===5 is verified by source (the Phase 7 diff never touches its
definition). SwiftShader rig limits acceptable — boot/presence only."""
import glob, json, sys, time
sys.path.insert(0, '/home/hatch/workspace/gwynn-oak-game/cutscene-previews/batch/venv/lib/python3.12/site-packages')
from playwright.sync_api import sync_playwright

CHROME = glob.glob('/home/hatch/.cache/ms-playwright/chromium-*/chrome-linux64/chrome')[0]
URL = 'http://127.0.0.1:8980/index.html'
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
            state = pg.evaluate("""() => {
              const P7 = window.__ONLINE_P7;
              return {
                p7: !!P7,
                p7state: P7 ? (() => { try { const s = P7.state(); return s ? {
                    mode: s.mode, label: s.label, count: s.count, cap: s.cap,
                    transport: s.transport, loadState: s.loadState,
                    codecOk: P7.codec.codeOk('DMV-ABC234') === true && P7.codec.codeOk('DMV-ABC123') === false,
                    peerId: P7.codec.peerId('DMV-ABC234') } : null;
                  } catch (e) { return 'err:' + e.message; } })() : null,
                labelHook: typeof window.__ONL_SESSION_LABEL === 'function' ? window.__ONL_SESSION_LABEL() : null,
                peerAtBoot: typeof window.Peer,
                mpApp: (window.__PHONE && window.__PHONE.apps) ? !!window.__PHONE.apps.MULTIPLAYER : null,
                p1: !!window.__ONLINE_P1, p3: !!window.__ONLINE_P3, p5: !!window.__ONLINE_P5,
                p6: !!window.__ONLINE_P6, online: !!window.__ONLINE
              };
            }""")
        except Exception as e:
            state = {'eval_error': str(e)}
        if state and state.get('p7'):
            break
    print(json.dumps(state, indent=1))
    print('PAGEERRORS:', len(errors), errors[:5])
    real_cerr = [c for c in cerr if '404' not in c and 'Failed to load resource' not in c]
    print('CONSOLE_ERRORS(non-404):', len(real_cerr), real_cerr[:5])
    b.close()
