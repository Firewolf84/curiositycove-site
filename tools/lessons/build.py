#!/usr/bin/env python3
"""build.py NEW BASE : see README.md"""
import glob, os, re, subprocess, sys
from common import *
new, base = sys.argv[1], sys.argv[2]
if base == 'main':
    html = subprocess.run(['git', 'show', 'origin/main:learn/index.html'], cwd=ROOT, capture_output=True, check=True).stdout.decode('utf-8')
else: html = open(f'{BUILDS}/{base}.html', encoding='utf-8', newline='').read()
parts = sorted(glob.glob(f'{WORK}/{new}_?_end.js')); assert parts, 'no source files'
js = ''.join(open(p, encoding='utf-8').read().rstrip() + '\n' for p in parts)
open(f'{WORK}/{new}_end.js', 'w', encoding='utf-8').write(js)
assert html.count(LAST) == 1
html = html.replace(LAST, js + LAST)
out = f'{WORK}/index.html'; open(out, 'w', encoding='utf-8', newline='').write(html)
if os.path.exists(f'{WORK}/{new}_post.py'): subprocess.run([sys.executable, f'{WORK}/{new}_post.py'], check=True)
html = open(out, encoding='utf-8', newline='').read()
es = os.environ.get('CC_ESBUILD', '/home/claude/nodetools/node_modules/.bin/esbuild')
ok = True
for i, m in enumerate(re.finditer(r'<script(?![^>]*\bsrc=)([^>]*)>(.*?)</script>', html, re.S)):
    if 'json' in m[1] or len(m[2]) < 50: continue
    open('/tmp/_syn.js', 'w', encoding='utf-8').write(m[2])
    r = subprocess.run([es, '/tmp/_syn.js', '--target=safari15', '--outfile=/tmp/_syn_out.js', '--allow-overwrite', '--log-level=error'], capture_output=True, text=True)
    if r.returncode: ok = False; print('SYNTAX', i, r.stderr[:1500])
test_copy(out); print(new, len(html), 'OK' if ok else 'BROKEN')
