#!/usr/bin/env python3
"""Smoke test for the learning app (learn/index.html).

Opens the app for every curriculum (CAPS, Cambridge) and grade, opens every subject shown,
starts every lesson, builds a paper for every subject and reports page errors.

Needs: a server on http://localhost:8765 serving the repo root, and Playwright with Chrome.
Usage: python3 tools/test_app.py [--quick]
"""
import asyncio, os, re, sys
from playwright.async_api import async_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'learn', 'index.html')
TEST = os.path.join(ROOT, 'learn', '_test.html')
QUICK = '--quick' in sys.argv

s = open(SRC, encoding='utf-8').read()
last = "if (S.active && P()) screen = 'home';"
assert s.count(last) == 1, 'final line changed: update tools/test_app.py'
s = s.replace(last, last + " window.__go = go; window.__S = () => S; window.__AF = actsFor; window.__bp = buildPaper; window.__SUBJ = SUBJ; window.__shown = () => SUBJ.filter(x => subjShown(x, P()) || subjBase(x, P(), P().grade)).map(x => x.id);")
open(TEST, 'w', encoding='utf-8').write(s)
CAM_BAD = re.compile(r'\bCAPS\b|\bGrade \d|\bR\d+\b|South Africa')


async def onboard(pg, cur, g):
    U = 'http://localhost:8765/learn/_test.html'
    await pg.goto(U); await pg.evaluate('localStorage.clear()'); await pg.goto(U); await pg.wait_for_timeout(250)
    await pg.click("text=Let's start"); await pg.fill('#nm', 'Test'); await pg.click('[data-act=onb-next]')
    await pg.click(f'[data-act=cur][data-v={cur}]'); await pg.click('[data-act=onb-next]')
    await pg.click(f"[data-act=grade][data-v='{g}']"); await pg.click('[data-act=onb-next]'); await pg.click('[data-act=onb-next]'); await pg.click('[data-act=onb-done]')
    await pg.wait_for_timeout(300)


async def main():
    errs, notes, lessons = [], [], 0
    async with async_playwright() as pw:
        b = await pw.chromium.launch(channel='chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 820, 'height': 1180})
        where = ['']
        pg.on('pageerror', lambda e: errs.append(f'{where[0]}: {e}'))
        for cur in ['caps', 'cam']:
            for g in (range(0, 12, 3) if QUICK else range(12)):
                where[0] = f'{cur} g{g} onboarding'
                await onboard(pg, cur, g)
                # switch on every optional subject for this grade so all get tested
                await pg.evaluate(f"(() => {{ const p = __S().profiles[0]; p.subSel = p.subSel || {{}}; p.subSel['{cur}:{g}'] = __SUBJ.map(x => x.id); }})()")
                for sid in await pg.evaluate('__shown()'):
                    ids = await pg.evaluate(f"__AF('{sid}', {g}).filter(a => !/^(mix|chal)_/.test(a.id)).map(a => a.id)")
                    if not ids: continue
                    where[0] = f'{cur} g{g} {sid} subject'
                    await pg.evaluate(f"__go('subject', {{ s: '{sid}' }})"); await pg.wait_for_timeout(60)
                    for i in (ids[:3] if QUICK else ids):
                        where[0] = f'{cur} g{g} {sid} {i}'
                        await pg.evaluate(f"__go('subject', {{ s: '{sid}' }})")
                        await pg.evaluate(f"(() => {{ const b = document.querySelector('[data-act=start][data-id=\"{i}\"]'); if (b) b.click(); }})()")
                        await pg.wait_for_timeout(40); lessons += 1
                        if cur == 'cam':
                            t = await pg.evaluate("document.getElementById('app').innerText")
                            m = CAM_BAD.search(t)
                            if m: notes.append(f'{where[0]}: Cambridge text mentions "{m.group(0)}"')
                    where[0] = f'{cur} g{g} {sid} paper'
                    await pg.evaluate(f"__bp('{sid}', {g})")
                where[0] = f'{cur} g{g} assessments'
                await pg.evaluate("__go('assess')"); await pg.wait_for_timeout(80)
        await b.close()
    os.remove(TEST)
    print(f'{lessons} lessons opened')
    for n in notes[:30]: print('NOTE', n)
    for e in errs[:30]: print('ERROR', e)
    print('errors', len(errs))
    sys.exit(1 if errs else 0)

asyncio.run(main())
