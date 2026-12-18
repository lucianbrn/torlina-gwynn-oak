#!/usr/bin/env python3
"""Phase 7 real-transport attempt: two headless Chromium pages on this
VM talking through the PUBLIC PeerJS cloud broker (0.peerjs.com) using
the game's own peer-id scheme and message envelope.

RESULT on this VM (2026-12-18): NOT ACHIEVED. Three attempts (direct,
via the sandbox egress proxy, via the proxy with env credentials) all
fail at the WebSocket signaling step — PeerJS error type 'network' —
while the broker's HTTP id endpoint answers fine via curl. The VM's
Chromium cannot open WSS to 0.peerjs.com. Verification therefore
stands on logic-test-p7.js (full state machine, fake broker, real
game code) + the boot probe. Per ONLINE-FINISH-PLAN.md, multiplayer
is only 'done' when verified on real machines over a real network;
that check remains open for the owner's PC."""
import glob, json, sys, time
sys.path.insert(0, '/home/hatch/workspace/gwynn-oak-game/cutscene-previews/batch/venv/lib/python3.12/site-packages')
from playwright.sync_api import sync_playwright

CHROME = glob.glob('/home/hatch/.cache/ms-playwright/chromium-*/chrome-linux64/chrome')[0]
BASE = 'http://127.0.0.1:8980/qa/online/loopback-p7.html'

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=CHROME, args=[
        '--no-sandbox', '--disable-dev-shm-usage', '--use-angle=swiftshader',
        '--enable-unsafe-swiftshader', '--disable-gpu-sandbox', '--mute-audio', '--proxy-server=http://hatch-runtime:cff695a2d8664554abfff0c87e6bbb93@hatch-egress-proxy:3128'])
    ctx = b.new_context()
    host = ctx.new_page(); joiner = ctx.new_page()
    herr, jerr = [], []
    host.on('pageerror', lambda e: herr.append(str(e)))
    joiner.on('pageerror', lambda e: jerr.append(str(e)))
    host.goto(BASE + '?role=host', wait_until='load', timeout=60000)
    time.sleep(6)
    hs = host.evaluate("() => window.RESULT")
    print('HOST after 6s:', json.dumps(hs))
    if hs.get('stage') == 'host-open':
        joiner.goto(BASE + '?role=join', wait_until='load', timeout=60000)
        for i in range(12):
            time.sleep(5)
            js = joiner.evaluate("() => window.RESULT")
            hs = host.evaluate("() => window.RESULT")
            print('t+%ds JOINER:' % ((i + 1) * 5), json.dumps(js))
            print('t+%ds HOST:  ' % ((i + 1) * 5), json.dumps(hs))
            if js.get('stage') == 'roundtrip-complete':
                break
    print('HOST pageerrors:', herr[:3])
    print('JOINER pageerrors:', jerr[:3])
    b.close()
