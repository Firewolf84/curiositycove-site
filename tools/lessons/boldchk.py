#!/usr/bin/env python3
"""boldchk.py FILE… : bold text that runs over the end of a sentence (a page may be cut there, and ** would show)"""
import re, sys
for f in sys.argv[1:]:
    for line in open(f, encoding='utf-8'):
        for t in re.findall(r'`([^`]*)`', line):
            for b in t.split('**')[1::2]:
                if re.search(r'[a-zà-ÿ»)][.!?] [A-ZÀ-ÝÇ«–¿¡]', b): print(f.split('/')[-1], '|', b[:120])
