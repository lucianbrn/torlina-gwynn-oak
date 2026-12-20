#!/usr/bin/env python3
"""FREEWAY F3 rig boot probe — same recipe as boot-f1/boot-f2 (bundled Chromium,
SwiftShader, local server, ?autostart=1). Drives ONLY the shipped window hooks
(__TORLINA__, __FW, __F3) plus staged car state (the F1/F2 probe precedent:
teleports + speed pins, because the rig's own driving is too slow to stage a
stop). Asserts, on the F3 build:
  A. boot completes with __F3 live and ZERO page errors.
  B. rolling patrol: staging the player on I-95 spawns a patrol unit.
  C. checkpoint: forceSite('oak','oak-causeway') + staged approach builds the
     checkpoint, commits the player inside the cone line (FW stop state set),
     and a staged stop at the point reaches the talk/wave resolution.
Screenshots: f3-patrol.png, f3-checkpoint.png."""
import glob, json, subprocess, sys, time
sys.path.insert(0, '/home/hatch/workspace/gwynn-oak-game/cutscene-previews/batch/venv/lib/python3.12/site-packages')
from playwright.sync_api import sync_playwright

CHROME = glob.glob('/home/hatch/.cache/ms-playwright/chromium-*/chrome-linux64/chrome')[0]
PORT = 8979
URL = f'http://127.0.0.1:{PORT}/index.html?autostart=1'
OUT = '/home/hatch/workspace/gwynn-oak-game/f3-work/qa-out'
errors, cerr = [], []
def note(k, v):
    print(k, '=', json.dumps(v) if not isinstance(v, str) else v, flush=True)

def car_do(pg, body):
    return pg.evaluate("() => { const T = window.__TORLINA__; const nm = T.state().inCar; const c = T.cars.find(x => x.name === nm) || null; if (!c) return null; " + body + " }")
def stage(pg, x, z, ang, spd):
    return car_do(pg, "c.x = %f; c.z = %f; c.ang = %f; c.speed = %f; c.pvx = Math.sin(%f) * %f; c.pvz = Math.cos(%f) * %f; c.engine = true; c.fuel = 80; c.damage = 0; return { x: c.x, z: c.z };" % (x, z, ang, spd, ang, spd, ang, spd))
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
                       cwd='/home/hatch/workspace/gwynn-oak-game/f3-work/serve',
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

        ready = wait_for(pg, "() => !!(window.__F3 && window.__FW && window.__TORLINA__ && window.__TORLINA__.state().started)", 300, 'boot')
        note('BOOT', 'ready' if ready else 'FAILED')
        note('PAGEERRORS_AT_BOOT', len(errors))
        for e in errors[:5]: note('ERR', e[:300])

        st = pg.evaluate("() => window.__F3.state()")
        note('F3_STATE', st)

        # B: patrol on I-95 — hold the player on the SB lane, re-pinning each poll
        t0 = time.time(); patrol = None
        while time.time() - t0 < 90:
            stage(pg, 1194.5, 3000, 0, 20)
            try:
                patrol = pg.evaluate("() => { const s = window.__F3.state(); return s.patrols.i95; }")
            except Exception:
                patrol = None
            if patrol: break
            time.sleep(2)
        note('PATROL_I95', patrol)
        try: pg.screenshot(path=OUT + '/f3-patrol.png')
        except Exception as e: note('SHOT_PATROL', 'failed: ' + str(e)[:120])

        # C: checkpoint — force the causeway site, stage 300 m out, then creep in
        ok = pg.evaluate("() => window.__F3.forceSite('oak', 'oak-causeway', false)")
        note('FORCE_SITE', ok)
        stage(pg, 104.5, 130, 0, 8)   # along=-300 on the approach lane
        cp = wait_for(pg, "() => window.__F3.state().cp", 60, 'cp-build')
        note('CP_BUILT', cp)
        # creep: hold at along=-60 until committed
        t0 = time.time(); phase = None
        while time.time() - t0 < 90:
            stage(pg, 104.5, 370, 0, 8)   # along=-60
            try: phase = pg.evaluate("() => { const c = window.__F3.state().cp; return c && c.phase; }")
            except Exception: phase = None
            if phase in ('committed', 'queuing', 'stopped', 'talk'): break
            time.sleep(2)
        note('CP_PHASE_AFTER_CREEP', phase)
        fw = pg.evaluate("() => window.__FW.state()")
        note('FW_STATE', fw)
        # roll to the stop point and hold still
        t0 = time.time(); phase = None; branch = None
        while time.time() - t0 < 120:
            stage(pg, 104.5, 424, 0, 0)   # along=-6, stopped
            try:
                r = pg.evaluate("() => { const c = window.__F3.state().cp; return c ? { phase: c.phase, branch: c.branch } : null; }")
            except Exception:
                r = None
            if r: phase, branch = r['phase'], r['branch']
            if phase in ('talk', 'done') or branch: break
            time.sleep(2)
        note('CP_STOP_PHASE', {'phase': phase, 'branch': branch})
        try: pg.screenshot(path=OUT + '/f3-checkpoint.png')
        except Exception as e: note('SHOT_CP', 'failed: ' + str(e)[:120])
        # let the talk resolve (clean driver -> wave -> done)
        t0 = time.time(); final = None
        while time.time() - t0 < 90:
            try: final = pg.evaluate("() => { const s = window.__F3.state(); return { cp: s.cp, served: s.served }; }")
            except Exception: final = None
            if final and (final['cp'] is None or final['cp']['phase'] == 'done'): break
            time.sleep(2)
        note('CP_FINAL', final)
        note('PAGEERRORS_TOTAL', len(errors))
        for e in errors[:8]: note('ERR', e[:300])
        note('CONSOLE_ERRORS', len(cerr))
        for e in cerr[:5]: note('CERR', e[:200])
        b.close()
finally:
    srv.terminate()
print('DONE')
