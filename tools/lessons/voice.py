#!/usr/bin/env python3
"""voice.py NEW : adds the spoken lines of the lessons named in NEW_end.js, and the hints and explanations of its QMORE(...) questions, to learn/voice/lines.json (missing ones only)"""
import re, subprocess, sys
from common import *
src = open(f'{WORK}/{sys.argv[1]}_end.js', encoding='utf-8').read()
ids = sorted(set(re.findall(r"\b(?:MPG|LC|LS|SC)\('([^']+)'", src)))
test_copy(f'{BUILDS}/{sys.argv[1]}.html')


qids = sorted(set(re.findall(r"^QMORE\('([^']+)'", src, re.M)))
code = "const out = []; const QMORE = (id, rows) => rows.forEach(r => out.push(r[1], r[2]));\n" + '\n'.join(re.findall(r"^QMORE\(.*?^\](?:, \d+)?\);$", src, re.S | re.M)) + "\nconsole.log(JSON.stringify(out));"
extra = json.loads(subprocess.run(['node', '-'], input=code, capture_output=True, text=True, check=True).stdout) if qids else []


async def f(g): return await g.evaluate("""([ids, extra]) => { const s = new Set(ids), o = ids.length ? __vx.voxAllLines(a => s.has(a.id)) : {}; extra.forEach(t => __vx.voxSplit(t).forEach(x => { if (/[0-9A-Za-z]/.test(x)) o[__vx.vhash(x)] = x; })); return o; }""", [ids, extra])
new = run(f); p = os.path.join(ROOT, 'learn', 'voice', 'lines.json'); raw = open(p, encoding='utf-8').read(); old = json.loads(raw)
add = {k: v for k, v in new.items() if k not in old}; old.update(add)
nl = '\n' if raw.endswith('\n') else ''; ind = re.match(r'\{\n( *)', raw); ind = len(ind[1]) if ind else None
srt = list(json.loads(raw)) == sorted(json.loads(raw))
open(p, 'w', encoding='utf-8').write(json.dumps(dict(sorted(old.items())) if srt else old, ensure_ascii=False, indent=ind) + nl)
print(len(ids) + len(qids), 'lessons,', len(add), 'new lines')
