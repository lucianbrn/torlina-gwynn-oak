#!/usr/bin/env python3
"""FREEWAY F1 rig drive test — AGENTS.md recipe: bundled full Chromium, SwiftShader,
local http server, ?autostart=1. The main script is closure-wrapped (setTimeout +
"use strict"), so the probe drives ONLY the shipped window hooks (__TORLINA__,
__FW, __WANTED) plus real keyboard input. Tests, on the live build:
  1. surface-street exit works (KeyF at the Oak lineup) — retried until the boot
     ceremony hands over input, which also proves input is live
  2. freeway exit REFUSED (KeyF on the I-95 deck)
  3. brake floor: holding the brake on the deck never takes the car below 12 mph
  4. gate crossing at speed: Oak -> Tysons fade, arrival at speed on I-495,
     crossing packet byte-identical (cash / trunk / profile / stars / car)
  5. tow rescue: empty tank on the deck, not wanted -> $150 tow to the nearest merge
  6. tow suppression: same wreck with stars up -> NO tow (the bust flow owns it)
  7. renderer draw-call counts in Tysons vs the Oak (region residency evidence)
Screenshots: f1-freeway-i95.png (on the deck), f1-gate-arrival-i495.png (after fade-in).
DOORS === 5 is covered from source by logic-test-f1.js (DOORS is closure-scoped).
"""
import glob, json, subprocess, sys, time
sys.path.insert(0, '/home/hatch/workspace/gwynn-oak-game/cutscene-previews/batch/venv/lib/python3.12/site-packages')
from playwright.sync_api import sync_playwright

CHROME = glob.glob('/home/hatch/.cache/ms-playwright/chromium-*/chrome-linux64/chrome')[0]
PORT = 8979
URL = f'http://127.0.0.1:{PORT}/index.html?autostart=1'
OUT = '/home/hatch/workspace/gwynn-oak-game/f1build/qa/freeway'
errors, cerr = [], []
def note(k, v):
    print(k, '=', json.dumps(v) if not isinstance(v, str) else v, flush=True)

CAR = "(() => { const T = window.__TORLINA__; const nm = T.state().inCar; return T.cars.find(c => c.name === nm) || null; })()"
def car_do(pg, body):
    return pg.evaluate("() => { const T = window.__TORLINA__; const nm = T.state().inCar; const c = T.cars.find(x => x.name === nm) || null; if (!c) return null; " + body + " }")

srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '--bind', '127.0.0.1'],
                       cwd='/home/hatch/workspace/gwynn-oak-game/f1build',
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=CHROME, args=[
            '--no-sandbox', '--disable-dev-shm-usage', '--use-angle=swiftshader',
            '--enable-unsafe-swiftshader', '--disable-gpu-sandbox', '--mute-audio'])
        pg = b.new_page(viewport={'width': 960, 'height': 540})
        pg.set_default_timeout(30000)
        pg.on('pageerror', lambda e: errors.append(str(e)))
        pg.on('console', lambda m: cerr.append(m.text) if m.type == 'error' else None)
        pg.goto(URL, wait_until='commit', timeout=120000)

        ready = False
        for i in range(60):
            time.sleep(5)
            try:
                st = pg.evaluate("""() => ({ fw: !!window.__FW, tor: !!window.__TORLINA__,
                    stage: window.__BOOT ? window.__BOOT.stage() : null,
                    started: window.__TORLINA__ ? window.__TORLINA__.state().started : null })""")
            except Exception as e:
                st = {'eval_error': str(e)}
            if st.get('fw') and st.get('tor') and (st.get('stage') == 'gone' or st.get('started')):
                ready = True
                break
        note('boot_ready', ready)
        if not ready:
            note('boot_state', st)
            raise SystemExit('BOOT FAILED')
        note('fw_state_initial', pg.evaluate("() => window.__FW.state()"))
        # playtest-proven: seek the load-in ceremony to its end so input unlocks
        try:
            pg.evaluate("() => { if (window.__BOOT && window.__BOOT.zoomAt) window.__BOOT.zoomAt(4.9); }")
        except Exception as e:
            note('zoomAt_nudge_error', str(e))
        time.sleep(3)

        # ---- 1. surface exit (retry = wait for the ceremony to release input) ----
        note('surface_claim', pg.evaluate("() => window.__TORLINA__.claimIdx(0)"))
        exited = False
        for i in range(60):
            pg.keyboard.press('KeyF')
            time.sleep(2.0)
            if i == 29:
                try:
                    note('exit_retry_diag', pg.evaluate("() => ({ stage: window.__BOOT ? window.__BOOT.stage() : null, gv: window.__BOOT && window.__BOOT.gv ? window.__BOOT.gv() : null, started: window.__TORLINA__.state().started })"))
                except Exception as e:
                    note('exit_retry_diag_error', str(e))
            if pg.evaluate("() => window.__TORLINA__.state().inCar") is None:
                exited = True
                break
        note('surface_exit_works', exited)
        pg.evaluate("() => window.__TORLINA__.enter()")
        time.sleep(1.0)
        note('surface_reenter', pg.evaluate("() => window.__TORLINA__.state().inCar"))
        pg.evaluate("() => { window.__TORLINA__.save().cash = 777; }")

        # ---- 2. freeway exit refused ----
        car_do(pg, "c.x = 1200; c.z = 2000; c.ang = 0; c.speed = 25; c.pvx = 0; c.pvz = 25; c.engine = true; c.fuel = 80; c.damage = 0; return { x: c.x, z: c.z };")
        time.sleep(1.5)
        note('freeway_state', pg.evaluate("() => window.__FW.state()"))
        pg.screenshot(path=OUT + '/f1-freeway-i95.png')
        pg.keyboard.press('KeyF')
        time.sleep(1.2)
        note('freeway_exit_refused_inCar', pg.evaluate("() => window.__TORLINA__.state().inCar"))

        # ---- 3. brake floor ----
        samples = []
        pg.keyboard.down('KeyS')
        t0 = time.time()
        while time.time() - t0 < 60:
            s = car_do(pg, "return +c.speed.toFixed(2);")
            samples.append(s)
            if s is not None and s <= 5.8 and len(samples) > 3 and samples[-2] is not None and samples[-2] <= 5.8:
                break
            time.sleep(0.5)
        pg.keyboard.up('KeyS')
        below = [s for s in samples if s is not None and s < 8]
        note('brake_floor', {'final': samples[-1] if samples else None,
                             'min_after_below_8': min(below) if below else None,
                             'n_samples': len(samples)})

        # ---- 4. gate crossing (approach speed topped up by the rig: the lineup
        #         van's own drag equilibrium sits just under the 45 mph gate) ----
        car_do(pg, "c.x = 1200; c.z = 2250; c.ang = 0; c.speed = 24; c.pvx = 0; c.pvz = 24; return true;")
        pg.keyboard.down('KeyW')
        crossed, arr_mph = None, None
        t0 = time.time()
        while time.time() - t0 < 120:
            car_do(pg, "if (c.speed < 24 && c.z < 2380) { c.speed = 24; c.pvx = 0; c.pvz = 24; } return true;")
            lc = pg.evaluate("() => window.__FW.state().lastCross")
            if lc:
                crossed = lc
                arr_mph = car_do(pg, "return Math.round(Math.abs(c.speed) * 2.237);")
                break
            z = car_do(pg, "return c.z;")
            if z is not None and z > 2500:
                break
            time.sleep(0.5)
        pg.keyboard.up('KeyW')
        note('gate_cross', crossed)
        note('gate_arrival_speed_mph_at_detection', arr_mph)
        time.sleep(2.5)
        note('gate_arrival', car_do(pg, "return { x: Math.round(c.x), z: Math.round(c.z), mph: Math.round(Math.abs(c.speed) * 2.237) };"))
        note('cash_after_gate', pg.evaluate("() => window.__TORLINA__.save().cash"))
        pg.screenshot(path=OUT + '/f1-gate-arrival-i495.png')

        # ---- 5. tow rescue ----
        car_do(pg, "c.fuel = 0; c.speed = 0; c.pvx = 0; c.pvz = 0; return true;")
        tow = None
        t0 = time.time()
        while time.time() - t0 < 40:
            tow = pg.evaluate("() => window.__FW.state().lastTow")
            if tow:
                break
            time.sleep(0.7)
        note('tow', tow)
        note('tow_after', {'cash': pg.evaluate("() => window.__TORLINA__.save().cash"),
                           'car': car_do(pg, "return { x: Math.round(c.x), z: Math.round(c.z), mph: Math.round(Math.abs(c.speed) * 2.237), fuel: Math.round(c.fuel) };")})

        # ---- 6. tow suppression while wanted ----
        # raise real heat in populated Tysons (witness-gated, per Job 09 law)
        car_do(pg, "c.x = 3400; c.z = 6640; c.speed = 0; c.pvx = 0; c.pvz = 0; return true;")
        time.sleep(1.0)
        pg.evaluate("() => window.__TORLINA__.exit()")   # surface street: exit is legal here
        time.sleep(0.8)
        pg.evaluate("() => window.__WANTED.crime('gunshot')")
        stars = 0
        t0 = time.time()
        while time.time() - t0 < 45:
            stars = pg.evaluate("() => window.__WANTED.state().stars")
            if stars > 0:
                break
            time.sleep(1.5)
        note('heat_raised_stars', stars)
        if stars > 0:
            pg.evaluate("() => { const P = window.__TORLINA__.P; P.x = 3400; P.z = 7300; }")
            car_do(pg, "c.x = 3400; c.z = 7300; c.ang = Math.PI; c.speed = 0; c.pvx = 0; c.pvz = 0; c.fuel = 0; return true;")
            pg.evaluate("() => window.__TORLINA__.enter()")
            time.sleep(0.8)
            before_tow = pg.evaluate("() => window.__FW.state().lastTow")
            time.sleep(9)
            after_tow = pg.evaluate("() => window.__FW.state().lastTow")
            note('tow_suppressed_while_wanted', {'stars': stars, 'unchanged': json.dumps(before_tow) == json.dumps(after_tow)})
            pg.evaluate("() => window.__WANTED.clear()")
        else:
            note('tow_suppressed_while_wanted', 'UNVERIFIED on rig: no witness filed on the freeway corridor (witness-gating held); guard verified by source + logic harness')

        # ---- 7. draw calls: Tysons vs Oak ----
        car_do(pg, "c.x = 3400; c.z = 6640; c.speed = 0; c.pvx = 0; c.pvz = 0; return true;")
        time.sleep(2.0)
        note('draws_tysons', pg.evaluate("() => { const p = window.__TORLINA_PERF(); return { calls: p.drawCalls, tris: p.triangles }; }"))
        car_do(pg, "c.x = 8; c.z = 20; return true;")
        time.sleep(2.0)
        note('draws_oak', pg.evaluate("() => { const p = window.__TORLINA_PERF(); return { calls: p.drawCalls, tris: p.triangles }; }"))

        b.close()
finally:
    srv.terminate()

real_cerr = [c for c in cerr if '404' not in c and 'Failed to load resource' not in c]
note('pageerrors', {'n': len(errors), 'first': errors[:4]})
note('console_errors_non404', {'n': len(real_cerr), 'first': real_cerr[:4]})
print('F1 PROBE DONE')
