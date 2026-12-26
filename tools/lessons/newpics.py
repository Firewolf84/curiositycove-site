#!/usr/bin/env python3
"""newpics.py OUTPREFIX FILE… : draws only the pictures that FILE… adds with jyPic(), 32 to a sheet (OUTPREFIX1.png, OUTPREFIX2.png …);
prints NONE (no picture or wrong page), CUT (text outside the picture) and WIDE (text wider than its box)"""
import re, sys
from common import *
out = sys.argv[1]; js = ''.join(open(p, encoding='utf-8').read() for p in sys.argv[2:])
pairs = [[a, int(b)] for a, b in re.findall(r"jyPic\('([^']+)', (\d+)", js)]


async def f(g):
    res = []
    for k in range(0, len(pairs), 32):
        n = await g.evaluate("""(ps) => { const T = __TE(), A = window.__AA || (window.__AA = __ACTS()); let h = '', miss = [];
          for (const [id, i] of ps) { const a = A.find(x => x.id === id) || { id }; const p = __IL(a) || [], n = (T[id] && T[id].pages || []).length; if (!p[i] || i >= n) { miss.push('NONE ' + id + ' p' + i + ' of ' + n); continue; } h += `<div style="width:300px;background:#fff"><div style="font:700 13px sans-serif;padding:6px">${id} p${i}</div><div style="padding:0 6px 6px">${p[i]}</div></div>`; }
          document.body.innerHTML = `<div id="sheet" style="display:grid;grid-template-columns:repeat(4,300px);gap:12px;padding:6px;align-items:start;background:#FCF9F4">${h}</div>`; document.body.style.cssText = 'margin:0;max-width:none;width:1260px';
          for (const s of document.querySelectorAll('#sheet svg')) { const v = s.viewBox.baseVal; if (!v || !v.width) continue; const w = s.getBoundingClientRect(); for (const t of s.querySelectorAll('text')) { const r = t.getBoundingClientRect(); if (r.left < w.left - 1 || r.right > w.right + 1 || r.bottom > w.bottom + 2) miss.push('CUT "' + t.textContent + '" ' + (s.getAttribute('aria-label') || ''));
            const cx = (r.left + r.right) / 2, cy = (r.top + r.bottom) / 2; let b = null; for (const q of s.querySelectorAll('rect')) { const c = q.getBoundingClientRect(); if (cx > c.left && cx < c.right && cy > c.top && cy < c.bottom && Math.abs((c.left + c.right) / 2 - cx) < 4 && (!b || c.width < b.width)) b = c; }
            if (b && r.width > b.width - 1) miss.push('WIDE "' + t.textContent + '" ' + Math.round(r.width - b.width) + ' ' + (s.getAttribute('aria-label') || '')); } }
          return miss; }""", pairs[k:k + 32])
        await g.wait_for_timeout(300); await (await g.query_selector('#sheet')).screenshot(path=f'{out}{k // 32 + 1}.png'); res += n
    return res
print(len(pairs), 'pictures')
for x in run(f, (1270, 1000)): print(x)
