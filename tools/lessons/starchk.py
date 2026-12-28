#!/usr/bin/env python3
"""starchk.py FILE … : finds stars in template texts that are left over after bold and italics, and suspicious bold text"""
import re,sys
for f in sys.argv[1:]:
    s=open(f).read()
    for m in re.finditer(r"`([^`]*)`", s):
        t=m.group(1)
        if '<' in t[:3]: continue
        u=re.sub(r"\*\*[^\s*](?:[^*\n]*[^\s*])?\*\*", "B", t)
        v=re.sub(r"\*[^\s*](?:[^*\n]*[^\s*])?\*", "I", u)
        if '*' in v:
            i=v.index('*'); print(f.split('/')[-1], '…', v[max(0,i-60):i+60].replace('\n',' '))
        for b in re.findall(r"\*\*([^*\n]+)\*\*", t):
            if len(b)>70 or b.startswith(' ') or b.endswith(' '): print(f.split('/')[-1],'BOLD?',b[:90])
