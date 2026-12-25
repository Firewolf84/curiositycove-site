#!/usr/bin/env python3
"""voice.py NEW : adds the spoken lines of the lessons named in NEW_end.js to learn/voice/lines.json (missing ones only)"""
import re, sys
from common import *
src = open(f'{WORK}/{sys.argv[1]}_end.js', encoding='utf-8').read()
ids = sorted(set(re.findall(r"\b(?:MPG|LC|LS|SC)\('([^']+)'", src)))
test_copy(f'{BUILDS}/{sys.argv[1]}.html')


async def f(g): return await g.evaluate("(ids) => { const s = new Set(ids); return __vx.voxAllLines(a => s.has(a.id)); }", ids)
new = run(f); p = os.path.join(ROOT, 'learn', 'voice', 'lines.json'); raw = open(p, encoding='utf-8').read(); old = json.loads(raw)
add = {k: v for k, v in new.items() if k not in old}; old.update(add)
nl = '\n' if raw.endswith('\n') else ''; ind = re.match(r'\{\n( *)', raw); ind = len(ind[1]) if ind else None
srt = list(json.loads(raw)) == sorted(json.loads(raw))
open(p, 'w', encoding='utf-8').write(json.dumps(dict(sorted(old.items())) if srt else old, ensure_ascii=False, indent=ind) + nl)
print(len(ids), 'lessons,', len(add), 'new lines')
