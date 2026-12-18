#!/usr/bin/env python3
"""ONLINE PHASE 6 headless boot probe — bundled full Chromium,
SwiftShader flags, local http server. Probes: __ONLINE_P6 loads and
answers state() with its constants, ground height at the two shop
anchors (88,12) / (88,40), and the arena corridor test at the
causeway entrance. DOORS===5 is verified by source (DOORS is
closure-scoped; the Phase 6 diff never touches its definition —
ids 46/larry/studio/deluxe/pool counted in source). SwiftShader rig
limits acceptable — this is a boot/presence probe, not a playtest."""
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
    for i in range(30):
        time.sleep(5)
        try:
            state = pg.evaluate("""() => {
              const H = (x, z) => { try { return window.__J3 && window.__J3.heightAt ? window.__J3.heightAt(x, z) : null; } catch (e) { return 'err:' + e.message; } };
              return {
                p6: !!window.__ONLINE_P6,
                p6state: window.__ONLINE_P6 ? (() => { try { const s = window.__ONLINE_P6.state(); return s ? {
                    shops: s.shops, built: s.built, corridor: s.constants.corridor,
                    paints: s.constants.paints, mods: Object.keys(s.constants.mods).length,
                    arenaMode: s.arena.mode, inArenaNow: s.arena.inArena } : null;
                  } catch (e) { return 'err:' + e.message; } })() : null,
                trials: window.__ONLINE_P6 ? (() => { try { return window.__ONLINE_P6.arena.trials().map(t => ({ id: t.id, cps: t.cps.length, len: Math.round(t.len) })); } catch (e) { return 'err:' + e.message; } })() : null,
                causewayInArena: window.__ONLINE_P6 ? window.__ONLINE_P6.arena.inArena(110, 186) : null,
                courtInArena: window.__ONLINE_P6 ? window.__ONLINE_P6.arena.inArena(10, 12) : null,
                sprayAnchorH: H(88, 12), customsAnchorH: H(88, 40),
                p1: !!window.__ONLINE_P1, p3: !!window.__ONLINE_P3, p5: !!window.__ONLINE_P5, online: !!window.__ONLINE
              };
            }""")
        except Exception as e:
            state = {'eval_error': str(e)}
        if state and state.get('p6'):
            break
    print(json.dumps(state, indent=1))
    print('PAGEERRORS:', len(errors), errors[:5])
    real_cerr = [c for c in cerr if '404' not in c and 'Failed to load resource' not in c]
    print('CONSOLE_ERRORS(non-404):', len(real_cerr), real_cerr[:5])
    b.close()
