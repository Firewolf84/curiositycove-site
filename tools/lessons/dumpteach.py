#!/usr/bin/env python3
from common import *
async def f(g):
    return await g.evaluate("""() => { const T = __TE(), o = {}; for (const id in T) { const P = T[id].pages; if (!P) continue; let pics = []; try { const p = __IL({ id }) || []; pics = p.map((x, i) => x ? i : -1).filter(i => i >= 0); } catch (e) { } o[id] = { p: P.map(p => ({ h: p.h, t: p.t, c: p.c, ex: p.ex })), m: T[id].mistake, pics }; } return o; }""")
r = run(f); json.dump(r, open('/tmp/teach.json', 'w'), ensure_ascii=False); print(len(r), 'lessons')
