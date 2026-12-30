#!/usr/bin/env python3
"""voicefirst.py GRADEINDEX [GRADEINDEX …] : writes tools/voice_first.json, the order in which the daily robot records lesson lines.
Whole lessons, one after another: core subjects first. Lines that already have a recording are left out."""
import re, subprocess, sys
from common import *
grades = [int(x) for x in sys.argv[1:]] or [3]
test_copy(os.path.join(ROOT, 'learn', 'index.html'))
# hints and explanations of the QMORE(...) questions, lesson by lesson
src = open(os.path.join(ROOT, 'learn', 'index.html'), encoding='utf-8').read()
code = "const out = {}; const QMORE = (id, rows) => { (out[id] = out[id] || []).push(...rows.flatMap(r => [r[1], r[2]])); };\n" + '\n'.join(re.findall(r"^QMORE\('.*?^\](?:, \d+)?\);$", src, re.S | re.M)) + "\nconsole.log(JSON.stringify(out));"
MORE_LINES = json.loads(subprocess.run(['node', '-'], input=code, capture_output=True, text=True, check=True).stdout)
FIRST = ['maths', 'eng', 'sci', 'ns', 'ss', 'life', 'gp', 'afr', 'code']


async def f(g): return await g.evaluate("""([grades, first, more]) => { const out = [], rank = s => { const i = first.indexOf(s); return i < 0 ? 99 : i; };
  for (const gr of grades) { const L = __ACTS().filter(a => a.g === gr && !/^(mix|chal)_/.test(a.id)).sort((a, b) => rank(a.s) - rank(b.s));
    for (const a of L) out.push([a.id, Object.keys(__vx.voxAllLines(x => x === a)).concat((more[a.id] || []).flatMap(t => __vx.voxSplit(t).map(__vx.vhash)))]); }
  return out; }""", [grades, FIRST, MORE_LINES])
R = run(f); os.remove(TV); V = os.path.join(ROOT, 'learn', 'voice'); lines = json.load(open(os.path.join(V, 'lines.json'), encoding='utf-8'))
seen, order, full = set(), [], 0
for i, ks in R:
    todo = [k for k in ks if k in lines and not os.path.exists(os.path.join(V, k + '.mp3'))]
    full += not todo
    for k in todo:
        if k not in seen: seen.add(k); order.append(k)
json.dump(order, open(os.path.join(ROOT, 'tools', 'voice_first.json'), 'w'), separators=(',', ':'))
print(len(MORE_LINES), 'lessons with extra questions'); print(len(R), 'lessons,', full, 'already complete,', len(order), 'lines to record first')
