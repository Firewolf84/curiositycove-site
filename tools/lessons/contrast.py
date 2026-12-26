#!/usr/bin/env python3
"""contrast.py CURRICULUM GRADEINDEX [light] [all] : opens every screen in dark mode (or light) and lists text that is hard to read
on its background (contrast under 3), so that no card keeps a light background under light writing; all = every lesson of the grade, not a sample"""
import sys
from common import *
import common
ALL = 'all' in sys.argv; cur, g = sys.argv[1], int(sys.argv[2]); scheme = 'light' if 'light' in sys.argv else 'dark'
s = open(os.path.join(ROOT, 'learn', 'index.html') if '--live' in sys.argv else os.environ.get('CC_FILE', os.path.join(WORK, 'index.html')), encoding='utf-8').read()
s = s.replace(LAST, HOOK + " window.__X = () => Object.keys(XVIEWS); window.__SUBJ = SUBJ; window.__scr = () => screen;")
name = f'_tC{os.getpid()}.html'; open(os.path.join(ROOT, 'learn', name), 'w', encoding='utf-8').write(s)
JS = r"""() => { const out = {}; const P = c => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const v = m[1].split(',').map(parseFloat); return [v[0], v[1], v[2], v.length > 3 ? v[3] : 1]; };
 const L = c => { const f = c.slice(0, 3).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; };
 const over = (a, b) => [0, 1, 2].map(i => a[i] * a[3] + b[i] * (1 - a[3])).concat(1);
 const bgs = e => { const st = []; for (; e; e = e.parentElement) { const cs = getComputedStyle(e), gi = cs.backgroundImage; if (gi && gi.includes('gradient')) { const cl = (gi.match(/rgba?\([^)]+\)/g) || []).map(P).filter(x => x && x[3] > .9); if (cl.length && !gi.includes('transparent') && !gi.includes('rgba(0, 0, 0, 0)')) { st.push(cl); return st; } } if (gi && gi.includes('url(')) { return null; } const c = P(cs.backgroundColor); if (c && c[3] > 0) { st.push([c]); if (c[3] >= .99) return st; } } st.push([[255, 255, 255, 1]]); return st; };
 const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
 while (n = w.nextNode()) { const t = n.textContent.trim(); if (!t || !/[\p{L}\d]/u.test(t)) continue; const e = n.parentElement; if (!e || e.closest('svg,script,style,option,canvas')) continue; const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue; const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || cs.display === 'none') continue; let op = 1; for (let q = e; q; q = q.parentElement) op *= parseFloat(getComputedStyle(q).opacity); if (op < .35) continue;
  const st = bgs(e); if (!st) continue; let worst = 99, wb = null; const base = st[st.length - 1]; for (const b0 of base) { let b = b0; for (let i = st.length - 2; i >= 0; i--) b = over(st[i][0], b); const f = over(P(cs.color) || [0, 0, 0, 1], b); const a = L(f), d = L(b), k = (Math.max(a, d) + .05) / (Math.min(a, d) + .05); if (k < worst) { worst = k; wb = b; } }
  if (worst < 3) { const key = (e.closest('[class]') || e).className + '|' + cs.color + '|' + wb.slice(0, 3).map(Math.round); if (!out[key]) out[key] = [worst.toFixed(2), t.slice(0, 60)]; } }
 return Object.entries(out).map(([k, v]) => v[0] + ' ' + k + ' :: ' + v[1]); }"""


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox'])
        c = await b.new_context(viewport={'width': 400, 'height': 860}, color_scheme=scheme); pg = await c.new_page()
        await pg.route('**/*', lambda r: r.continue_() if r.request.url.startswith(('http://localhost', 'data:', 'blob:')) else r.abort())
        U = 'http://localhost:8765/learn/' + name; seen = {}
        async def look(where):
            for l in await pg.evaluate(JS):
                k = l.split(' :: ')[0]
                if k not in seen: seen[k] = 1; print(where, '|', l)
        await pg.goto(U); await pg.wait_for_timeout(500); await look('start')
        await pg.click("text=Let's start"); await look('onb1'); await pg.fill('#nm', 'Test'); await pg.click('[data-act=onb-next]'); await look('onb2')
        await pg.click(f'[data-act=cur][data-v={cur}]'); await look('onb2b'); await pg.click('[data-act=onb-next]'); await look('onb3')
        await pg.click(f"[data-act=grade][data-v='{g}']"); await pg.click('[data-act=onb-next]'); await look('onb4'); await pg.click('[data-act=onb-next]'); await look('onb5'); await pg.click('[data-act=onb-done]'); await pg.wait_for_timeout(300)
        await pg.evaluate("() => { window.print = () => {}; window.open = () => null; window.confirm = () => false; window.alert = () => {}; window.__SAVE = {}; }")
        # crawl: start at every screen, press one button of each kind, look at whatever opens; new screens are crawled too
        todo = ['home', 'today', 'assess', 'compass', 'gate', 'parent'] + await pg.evaluate('__X()'); done, n = set(), 0
        base = await pg.evaluate("JSON.stringify(__S())"); BAD = ('del', 'remove', 'reset', 'out', 'wipe', 'erase', 'theme', 'newchild', 'onb', 'erase')
        async def back(x):
            await pg.evaluate("""([x, st]) => { const o = JSON.parse(st), S = __S(); for (const k in o) S[k] = o[k]; document.querySelectorAll('body > *:not(#app):not(script):not(nav):not(style)').forEach(e => { if (/fixed/.test(getComputedStyle(e).position) && !e.id) e.remove(); }); __go(x, x in __SAVE ? __SAVE[x] : {}); document.querySelectorAll('details').forEach(d => d.open = true); }""", [x, base]); await pg.wait_for_timeout(90)
        while todo and n < 900:
            x = todo.pop(0)
            if x in done: continue
            try: await back(x)
            except Exception as e: continue
            done.add(x); await pg.wait_for_timeout(200); await look(x)
            acts = await pg.evaluate("[...new Set([...document.querySelectorAll('[data-act]')].filter(e => e.getClientRects().length).map(e => e.dataset.act))]")
            for a in acts:
                if any(q in a for q in BAD): continue
                try:
                    await back(x); n += 1
                    await pg.evaluate("a => { const e = [...document.querySelectorAll(`[data-act='${a}']`)].find(e => e.getClientRects().length && !e.disabled); if (e) e.click(); }", a); await pg.wait_for_timeout(110); await look(f'{x} > {a}')
                    y = await pg.evaluate("() => { const y = __scr(); if (!(y in __SAVE)) __SAVE[y] = __CTX(); return y; }")
                    if y not in done and y not in todo: todo.append(y)
                except Exception as e: print('ERR', x, a, str(e)[:100].replace('\n', ' ')); await pg.goto(U); await pg.wait_for_timeout(400); await pg.evaluate("() => { window.print = () => {}; window.open = () => null; window.confirm = () => false; window.alert = () => {}; window.__SAVE = {}; }")
        missed = [x for x in await pg.evaluate('__X()') if x not in done]
        for sid in await pg.evaluate("__SUBJ.map(x => x.id)"):
            ids = await pg.evaluate(f"__AF('{sid}', {g}).filter(a => !/^(mix|chal)_/.test(a.id)).map(a => a.id)")
            if not ids: continue
            await pg.evaluate(f"__go('subject', {{ s: '{sid}' }})"); await pg.wait_for_timeout(80); await look('subject ' + sid)
            for i in (ids if ALL else ids[::max(1, len(ids) // 3)][:4]):
                try:
                    await pg.evaluate("([s, i]) => { __go('subject', { s }); const b = document.querySelector(`[data-act=start][data-id='${i}']`); if (b) b.click(); }", [sid, i]); await pg.wait_for_timeout(120)
                    for k in range(8 if ALL else 5):
                        await look(f'{sid} {i} {await pg.evaluate("__scr()")} {k}')
                        await pg.evaluate("() => { const o = document.querySelector('.opt, [data-act=opt], [data-act=ans]'); if (o) o.click(); }"); await pg.wait_for_timeout(60); await look(f'{sid} {i} answered')
                        await pg.evaluate("() => { const b = [...document.querySelectorAll('button')].find(b => /^(Next|Got it|Continue|Check|Start|Let.s go|Skip)/i.test(b.textContent.trim())); if (b) b.click(); }"); await pg.wait_for_timeout(90)
                    for v in ('lnotes', 'video'):
                        if i not in ids[:3]: continue
                        await pg.evaluate("([v, i]) => __go(v, { act: __ACTS().find(a => a.id === i) })", [v, i]); await pg.wait_for_timeout(150); await pg.evaluate("() => document.querySelectorAll('details').forEach(d => d.open = true)"); await look(v)
                except Exception as e: print('ERR', i, str(e)[:120].replace('\n', ' '))
        print(cur, g, scheme, len(done), 'screens', n, 'buttons; not reached:', ' '.join(missed), ';', len(seen), 'hard to read'); await b.close()
try: asyncio.run(main())
finally: os.remove(os.path.join(ROOT, 'learn', name))
