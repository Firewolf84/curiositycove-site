#!/usr/bin/env python3
"""survey.py cur subj,subj from to : see README.md"""
import sys
from common import *
cur, subs, a, b = sys.argv[1], sys.argv[2].split(','), int(sys.argv[3]), int(sys.argv[4])


async def f(g):
    return await g.evaluate("""([cur, subs, a, b]) => { const S = __S(), T = __TE(), o = []; for (let i = a; i <= b; i++) { S.profiles = [{ id: 'q', name: 'T', av: 'x', cur, grade: i, skills: {}, history: [], assess: [] }]; S.active = 'q'; for (const s of subs) for (const x of (__AF(s, i) || [])) { if (/^(mix|chal)_/.test(x.id)) continue; const P = (T[x.id] && T[x.id].pages) || []; const il = (__IL(x) || []).filter(Boolean).length; o.push([i, s, x.id, P.length, P.reduce((n, p) => n + String(p.t || '').length, 0), P.filter(p => p.ex).length, il, x.t]); } } return o; }""", [cur, subs, a, b])
r = run(f); json.dump(r, open('/tmp/survey.json', 'w'))
for x in r: print(x[0], x[1], x[2], 'pages', x[3], 'chars', x[4], 'ex', x[5], 'pics', x[6], '|', x[7])
