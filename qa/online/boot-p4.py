#!/usr/bin/env python3
"""ONLINE PHASE 4 headless boot probe — AGENTS.md recipe: bundled full
Chromium, SwiftShader flags, local http server. Probes: __ONLINE_P4
loads and answers state() with its constants, __ONLINE_P3 templates
include the new 'shop' template, and ground height at the shop
template origin. DOORS===5 is verified by source diff (DOORS is
closure-scoped; the Phase 4 diff never touches its definition —
ids 46/larry/studio/deluxe/pool counted in source). SwiftShader rig
limits acceptable — this is a boot/presence probe, not a playtest."""
import glob, json, sys, time
sys.path.insert(0, '/home/hatch/workspace/gwynn-oak-game/cutscene-previews/batch/venv/lib/python3.12/site-packages')
from playwright.sync_api import sync_playwright

CHROME = glob.glob('/home/hatch/.cache/ms-playwright/chromium-*/chrome-linux64/chrome')[0]
URL = 'http://127.0.0.1:8978/index.html'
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
                p4: !!window.__ONLINE_P4,
                p4state: window.__ONLINE_P4 ? (() => { try { const s = window.__ONLINE_P4.state(); return s ? {
                    props: s.properties.length, trades: s.trades, biz: s.biz,
                    tradeinRate: s.constants.tradeinRate, passiveCapHr: s.constants.passiveCapHr,
                    products: s.constants.products.length, buyers: s.constants.buyers.length } : null;
                  } catch (e) { return 'err:' + e.message; } })() : null,
                devCapHook: typeof window.__ONL_DEV_CAP_BONUS,
                p3: !!window.__ONLINE_P3,
                p3templates: window.__ONLINE_P3 ? (() => { try { const s = window.__ONLINE_P3.state(); return s ? Object.keys(s.templates) : null; } catch (e) { return 'err:' + e.message; } })() : null,
                listings: window.__ONLINE_X1 && window.__ONLINE_X1.listings ? window.__ONLINE_X1.listings().length : null,
                p1: !!window.__ONLINE_P1, p2: !!window.__ONLINE_P2, online: !!window.__ONLINE,
                shopOriginH: H(1080, 0), bizAnchorH: H(-36, 44)
              };
            }""")
        except Exception as e:
            state = {'eval_error': str(e)}
        if state and state.get('p4'):
            break
    print(json.dumps(state, indent=1))
    print('PAGEERRORS:', len(errors), errors[:5])
    real_cerr = [c for c in cerr if '404' not in c and 'Failed to load resource' not in c]
    print('CONSOLE_ERRORS(non-404):', len(real_cerr), real_cerr[:5])
    b.close()
