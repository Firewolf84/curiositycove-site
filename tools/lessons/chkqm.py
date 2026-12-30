#!/usr/bin/env python3
"""chkqm.py NEW [BASE] : checks the QMORE(...) questions in NEW_?_end.js: options, hints that give the answer away, questions that exist already, and near-doubles inside a lesson"""
import glob, re, subprocess, sys
from common import *
new = sys.argv[1]; base = sys.argv[2] if len(sys.argv) > 2 else None
src = ''.join(open(p, encoding='utf-8').read() for p in sorted(glob.glob(f'{WORK}/{new}_?_end.js')))
src = re.sub(r'const QMORE = .*?\n(?=/\*|QMORE)', '', src, flags=re.S)
js = "const out = []; const QMORE = (id, rows) => out.push([id, rows]);\n" + '\n'.join(re.findall(r"^QMORE\(.*?^\](?:, \d+)?\);$", src, re.S | re.M)) + "\nconsole.log(JSON.stringify(out));"
open('/tmp/_qm.js', 'w', encoding='utf-8').write(js)
L = json.loads(subprocess.run(['node', '/tmp/_qm.js'], capture_output=True, text=True, check=True).stdout)
html = open(f'{BUILDS}/{base}.html', encoding='utf-8').read() if base else ''
unesc = html.replace("\\'", "'")
W = lambda t: {w for w in re.findall(r"[a-z0-9]{4,}", t.lower())} - {'what', 'which', 'your', 'with', 'from', 'that', 'this', 'when', 'does', 'have', 'they', 'best'}
seen = {}; n = bad = longest = 0
for id, rows in L:
    prev = []
    for r in rows:
        n += 1; o = r[0].split('|'); q, a, wr = o[0], o[1], o[2:]
        def b(m):
            global bad; bad += 1; print(m, '|', id, '|', q[:90])
        if len(r) != 3 or not r[1] or not r[2]: b('HINT/WHY missing')
        if len(o) < 4 or len(set(x.strip().lower() for x in o)) != len(o): b(f'OPTIONS {len(o)}')
        if '|' in ''.join(r[1:]) or '**' in ''.join(r): b('MARKS')
        if len(a) > 8 and a.lower() in r[1].lower(): b('HINT GIVES ANSWER')
        if len(a) > max(map(len, wr)): longest += 1
        if q in seen: b('TWICE, also in ' + seen[q])
        seen[q] = id
        if unesc and ("'" + q + '|') in unesc: b('EXISTS ALREADY')
        w = W(q)
        for pq, pa in prev:
            if w and len(w & W(pq)) / max(1, min(len(w), len(W(pq)))) > .8 and W(a) == W(pa): b('NEAR DOUBLE of ' + pq[:60])
        prev.append((q, a))
        if re.search(r'\d{1,3},\d{3}\b', ' '.join(r)): b('comma in a number?')
print(len(L), 'lessons', n, 'questions; bad', bad, '; right answer is the longest option in', f'{longest * 100 // max(1, n)}%')
