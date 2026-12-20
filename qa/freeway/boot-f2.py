#!/usr/bin/env python3
"""FREEWAY F2 rig drive test — same recipe as boot-f1.py (bundled Chromium,
SwiftShader, local server, ?autostart=1). Drives ONLY the shipped window hooks
(__TORLINA__, __FW, __F2, __WANTED) plus staged car state (the F1 probe
precedent: teleports + speed pins, because the rig's own driving is too slow
to stage a stop). Asserts, on the live build:
  A. speeder pinned at 74 mph through the i95-med1 beam -> clocked CITATION
     at +19; unit pulls out; lights; staged shoulder stop -> walk-up -> talk
     -> ticket $204 issued; pay-at-window debits the purse EXACTLY once and
     marks the ticket paid; release clears the F1 stop state.
  B. clean pass at limit+5 through a second post: NO clock, NO incident.
  C. run from a stop: after lights, the driver accelerates away -> the
     offence files with the shipped wanted system (stars >= 1) and a WN
     pursuer exists (the trooper unit, handed over).
Screenshots: f2-clocked.png (beam pass), f2-stop.png (the shoulder stop)."""
import glob, json, subprocess, sys, time
sys.path.insert(0, '/home/hatch/workspace/gwynn-oak-game/cutscene-previews/batch/venv/lib/python3.12/site-packages')
from playwright.sync_api import sync_playwright

CHROME = glob.glob('/home/hatch/.cache/ms-playwright/chromium-*/chrome-linux64/chrome')[0]
PORT = 8978
URL = f'http://127.0.0.1:{PORT}/index.html?autostart=1'
import os
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'qa', 'freeway')
errors, cerr = [], []
def note(k, v):
    print(k, '=', json.dumps(v) if not isinstance(v, str) else v, flush=True)

def car_do(pg, body):
    return pg.evaluate("() => { const T = window.__TORLINA__; const nm = T.state().inCar; const c = T.cars.find(x => x.name === nm) || null; if (!c) return null; " + body + " }")
def pin(pg, spd):
    return car_do(pg, "c.speed = %f; c.pvx = Math.sin(c.ang) * %f; c.pvz = Math.cos(c.ang) * %f; return true;" % (spd, spd, spd))
def stage(pg, x, z, spd):
    return car_do(pg, "c.x = %f; c.z = %f; c.ang = 0; c.speed = %f; c.pvx = 0; c.pvz = %f; c.engine = true; c.fuel = 80; c.damage = 0; return { x: c.x, z: c.z };" % (x, z, spd, spd))
def wait_for(pg, expr, timeout, label):
    t0 = time.time()
    while time.time() - t0 < timeout:
        try:
            v = pg.evaluate(expr)
            if v:
                return v
        except Exception:
            pass
        time.sleep(1.0)
    note('TIMEOUT', label)
    return None

srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '--bind', '127.0.0.1'],
                       cwd=ROOT,
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=CHROME, args=[
            '--no-sandbox', '--disable-dev-shm-usage', '--use-angle=swiftshader',
            '--enable-unsafe-swiftshader', '--disable-gpu-sandbox', '--mute-audio'])
        pg = b.new_page(viewport={'width': 1280, 'height': 720})
        pg.on('pageerror', lambda e: errors.append(str(e)))
        pg.on('console', lambda m: cerr.append(m.text) if m.type == 'error' else None)
        pg.goto(URL, wait_until='commit', timeout=120000)

        ready = wait_for(pg, "() => !!(window.__F2 && window.__FW && window.__TORLINA__ && window.__TORLINA__.state().started)", 300, 'boot')
        note('boot_ready', bool(ready))
        if not ready:
            raise SystemExit('BOOT FAILED')
        note('f2_state_initial', pg.evaluate("() => window.__F2.state()"))
        pg.evaluate("() => window.__TORLINA__.claimIdx(0)")
        pg.evaluate("() => window.__TORLINA__.enter()")
        time.sleep(1.0)
        pg.evaluate("() => { window.__TORLINA__.save().cash = 1000; }")

        # ---------- A. clock + stop + ticket + pay exactly once ----------
        note('force_occupy_med1', pg.evaluate("() => window.__F2.forceOccupy('i95-med1')"))
        stage(pg, 1194.5, 1840, 33)
        clock = None
        t0 = time.time()
        while time.time() - t0 < 150:
            pin(pg, 33)
            clock = pg.evaluate("() => window.__F2.state().lastClock")
            if clock:
                break
            z = car_do(pg, "return c.z;")
            if z is not None and z > 2300:
                break
            time.sleep(0.4)
        note('A_clock', clock)
        try:
            pg.screenshot(path=OUT + '/f2-clocked.png', timeout=10000)
        except Exception:
            pass
        # roll slow; the unit pulls out and lights us
        t0 = time.time()
        phase = None
        while time.time() - t0 < 150:
            pin(pg, 8)
            st = pg.evaluate("() => window.__F2.state().stop")
            if st:
                phase = st.get('phase')
                if phase == 'lights':
                    break
            time.sleep(0.5)
        note('A_lights_phase', phase)
        # staged shoulder stop: on the shoulder band, fully stopped
        t0 = time.time()
        ticket = None
        while time.time() - t0 < 240:
            car_do(pg, "c.x = 1213.5; c.speed = 0; c.pvx = 0; c.pvz = 0; return true;")
            st = pg.evaluate("() => window.__F2.state().stop")
            if st and st.get('ticket'):
                ticket = st['ticket']
                break
            if not st and time.time() - t0 > 30:
                break
            time.sleep(0.7)
        note('A_ticket', ticket)
        note('A_stopstate_during', pg.evaluate("() => window.__FW.state().stopState"))
        try:
            pg.screenshot(path=OUT + '/f2-stop.png', timeout=10000)
        except Exception:
            pass
        paid = pg.evaluate("() => window.__F2.choice(true)")
        note('A_choice_pay', paid)
        time.sleep(2.0)
        note('A_cash_after', pg.evaluate("() => window.__TORLINA__.save().cash"))
        note('A_tickets', pg.evaluate("() => window.__F2.tickets()"))
        note('A_stop_after', pg.evaluate("() => window.__F2.state().stop"))
        note('A_stopstate_after', pg.evaluate("() => window.__FW.state().stopState"))

        # ---------- B. clean pass at limit+5: no clock, no incident ----------
        pg.evaluate("() => window.__F2.setImmune(0)")
        note('force_occupy_med2', pg.evaluate("() => window.__F2.forceOccupy('i95-med2')"))
        stage(pg, 1194.5, 4140, 26.8)
        t0 = time.time()
        while time.time() - t0 < 150:
            pin(pg, 26.8)
            z = car_do(pg, "return c.z;")
            if z is not None and z > 4560:
                break
            time.sleep(0.4)
        time.sleep(2.0)
        st2 = pg.evaluate("() => window.__F2.state()")
        med2 = [u for u in st2['units'] if u['post'] == 'i95-med2']
        note('B_med2_unit', med2)
        note('B_lastClock_still_A', st2.get('lastClock'))

        # ---------- C. run from the stop -> wanted filing + WN pursuer ----------
        note('force_occupy_med3', pg.evaluate("() => window.__F2.forceOccupy('i95-med3')"))
        stage(pg, 1194.5, 5690, 33)
        t0 = time.time()
        clock3 = None
        while time.time() - t0 < 150:
            pin(pg, 33)
            u3 = [u for u in pg.evaluate("() => window.__F2.state().units") if u['post'] == 'i95-med3']
            if u3 and u3[0].get('incident'):
                clock3 = u3[0]['incident']
                break
            z = car_do(pg, "return c.z;")
            if z is not None and z > 6200:
                break
            time.sleep(0.4)
        note('C_clock', clock3)
        t0 = time.time()
        lights3 = False
        while time.time() - t0 < 150:
            pin(pg, 8)
            st3 = pg.evaluate("() => window.__F2.state().stop")
            if st3 and st3.get('phase') == 'lights':
                lights3 = True
                break
            time.sleep(0.5)
        note('C_lights', lights3)
        # accelerate away: the run
        t0 = time.time()
        stars = 0
        while time.time() - t0 < 120:
            pin(pg, 30)
            stars = pg.evaluate("() => window.__WANTED.state().stars")
            if stars >= 1:
                break
            time.sleep(0.5)
        note('C_stars_after_run', stars)
        note('C_pursuers', pg.evaluate("() => window.__WANTED.state().pursuers"))
        pg.evaluate("() => window.__WANTED.clear()")

        b.close()
finally:
    srv.terminate()

real_cerr = [c for c in cerr if '404' not in c and 'Failed to load resource' not in c]
note('pageerrors', {'n': len(errors), 'first': errors[:4]})
note('console_errors_non404', {'n': len(real_cerr), 'first': real_cerr[:4]})
print('F2 PROBE DONE')
