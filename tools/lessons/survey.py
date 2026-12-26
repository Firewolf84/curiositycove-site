#!/usr/bin/env python3
"""survey.py [SUBJECT GRADEINDEX [CHARS]] : without arguments a table of teaching pages without a picture (and the average length) per subject and grade;
with a subject and a grade index (grade - 1) the text of every page that has no picture"""
import sys
from common import *


async def f(g): return await g.evaluate("""() => { const T = __TE(), out = []; for (const a of __ACTS()) { const t = T[a.id]; if (!t || !t.pages || typeof a.g !== 'number') continue; let p = []; try { p = __IL(a) || []; } catch (e) {} out.push([a.g, a.s, a.id, a.t, t.pages.map((x, i) => [String(x.h || x[0] || ''), String(x.t || x[1] || ''), p[i] || x.v || x[3] && 0 ? 1 : 0, x.ex || x[4] ? 1 : 0])]); } return out; }""")
if __name__ == '__main__':
    test_copy(os.path.join(WORK, 'index.html')); R = run(f)
    if len(sys.argv) > 2:
        n = int(sys.argv[3]) if len(sys.argv) > 3 else 330; k = 0
        for g, s, i, t, P in R:
            if s != sys.argv[1] or g != int(sys.argv[2]) or all(p[2] for p in P): continue
            print('##', i, '|', t)
            for j, p in enumerate(P):
                if not p[2]: k += 1; print(f'[{j}] {p[0]}: {p[1][:n]}')
        print('missing', k)
    else:
        D = {}
        for g, s, i, t, P in R: d = D.setdefault(s, {}).setdefault(g, [0, 0, 0, 0, 0]); d[0] += 1; d[1] += len(P); d[2] += sum(1 - p[2] for p in P); d[3] += sum(len(p[1]) for p in P); d[4] += sum(p[3] for p in P)
        for s in sorted(D): print(s, ' '.join(f'{g + 1}:{d[0]}les/{d[1] / d[0]:.1f}p/{d[3] // d[0]}ch/{d[4] / d[0]:.1f}ex/{d[2]}miss' for g, d in sorted(D[s].items())))
