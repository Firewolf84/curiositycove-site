#!/usr/bin/env python3
import json, sys
t = json.load(open('/tmp/teach.json'))
for id in sys.argv[1].split(','):
    x = t.get(id)
    if not x: print('##', id, 'NOT FOUND'); continue
    print('##', id, 'pics at', ','.join(map(str, x['pics'])))
    for i, p in enumerate(x['p']):
        print(f"[{i}] {p['h']}: {p['t']}"); print('    ?', p['c'])
        if p.get('ex'): print('    ex:', p['ex']['q'], '->', ' / '.join(p['ex']['s']), '->', p['ex']['a'])
    print('   mistake:', x['m'])
