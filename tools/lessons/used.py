#!/usr/bin/env python3
"""used.py "regex" … : in which lessons a story or name already appears (needs dumpteach.py first)"""
import json, re, sys
t = json.load(open('/tmp/teach.json'))
for q in sys.argv[1:]:
    r = re.compile(q, re.I); hit = {}
    for id, x in t.items():
        n = sum(len(r.findall(' '.join([p['h'] or '', p['t'] or '', p['c'] or '', json.dumps(p.get('ex') or '', ensure_ascii=False)]))) for p in x['p'])
        if n: hit[id] = n
    print(q, ':', sum(hit.values()), dict(sorted(hit.items(), key=lambda k: -k[1])[:8]))
