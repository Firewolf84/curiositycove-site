#!/usr/bin/env python3
"""walk.py cur gradeIndex id,id : see README.md"""
import sys
from common import *
cur, grade, ids = sys.argv[1], int(sys.argv[2]), sys.argv[3].split(',')


async def f(g):
    errs = []; g.on('pageerror', lambda e: errs.append(str(e))); probs = []; pages = 0
    for id in ids:
        n = await g.evaluate("""([cur, grade, id]) => { const S = __S(); S.profiles = [{ id: 'q', name: 'T', av: 'x', cur, grade, skills: {}, history: [], assess: [] }]; S.active = 'q'; const a = __ACTS().find(x => x.id === id); if (!a) return -1; __go('subject', { s: a.s }); const b = document.querySelector(`[data-act=start][data-id="${id}"]`); if (b) b.click(); else return -2; return __TE()[id].pages.length; }""", [cur, grade, id])
        if n < 0: probs.append(f'{id}: {"no lesson" if n == -1 else "not on the subject page"}'); continue
        await g.wait_for_timeout(80)
        for i in range(n):
            r = await g.evaluate("""(i) => { const c = __CTX(); c.st = 1; c.pg = i; c.exs2 = c.exs2 || {}; c.exs2[i] = true; __R(); const t = document.getElementById('app').innerText; const out = []; if (/undefined|NaN|\\[object/.test(t)) out.push('undefined'); if (document.documentElement.scrollWidth > innerWidth + 1) out.push('too wide ' + document.documentElement.scrollWidth); if (!document.querySelector('#app svg[role=img], #app svg')) out.push('no picture'); if (/\\*\\*/.test(t)) out.push('stars'); return out; }""", i)
            pages += 1; probs += [f'{id} p{i}: {x}' for x in r]
    for p in probs[:40]: print(p)
    for e in errs[:10]: print('JS', e)
    print(cur, grade, 'lessons', len(ids), 'pages', pages, 'problems', len(probs), 'js errors', len(errs))
run(f, (390, 844))
