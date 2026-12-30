#!/usr/bin/env python3
"""qcount.py GRADEINDEX subj,subj [x] : how many different quiz questions the lessons have (300 draws each); x lists every lesson"""
import sys
from common import *
async def f(g): return await g.evaluate("""([gi, ss]) => { const out = []; for (const a of __ACTS()) { if (a.g !== gi || (ss.length && !ss.includes(a.s)) || !__G[a.id]) continue; const s = {}; let e = ''; for (let i = 0; i < 300; i++) { try { const q = __G[a.id](i % 15); const k = q.form ? String(q.form).replace(/^(mc|tf):/, '').split('|')[0] : String(q.prompt) + '|' + String(q.vis || '').replace(/<[^>]+>/g, ' ') + '|' + q.answer; s[k] = 1; } catch (x) { e = String(x).slice(0, 60); } } out.push([a.s, a.id, a.t, Object.keys(s).length, e, a.type || '']); } return out; }""", [int(sys.argv[1]), [x for x in sys.argv[2].split(',') if x]])
test_copy(os.path.join(WORK,'index.html'))
R=run(f); D={}
for r in R: D.setdefault(r[0],[]).append(r)
for s in D:
    v=sorted(x[3] for x in D[s]); print(s,len(v),'lessons; different questions: min',v[0],'median',v[len(v)//2],'max',v[-1],'| under 25:',sum(x<25 for x in v))
if len(sys.argv)>3:
    for r in R: print(r[0],r[1],r[2],r[3],r[4],r[5])
