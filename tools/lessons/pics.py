#!/usr/bin/env python3
"""pics.py OUT.png FROM id id … : see README.md"""
import sys
from common import *
out, frm, ids = sys.argv[1], int(sys.argv[2]), sys.argv[3:]


async def f(g):
    n = await g.evaluate("""([ids, frm]) => { const T = __TE(), A = __ACTS(); let h = ''; let miss = [];
      for (const id of ids) { const a = A.find(x => x.id === id) || { id }; const p = __IL(a) || [], n = (T[id] && T[id].pages || []).length; for (let i = frm < 0 ? Math.max(0, n + frm) : frm; i < n; i++) { if (!p[i]) { miss.push(id + ' p' + i); continue; } h += `<div style="width:300px;background:#fff"><div style="font:700 13px sans-serif;padding:6px">${id} p${i}</div><div style="padding:0 6px 6px">${p[i]}</div></div>`; } }
      document.body.innerHTML = `<div id="sheet" style="display:grid;grid-template-columns:repeat(4,300px);gap:12px;padding:6px;align-items:start;background:#FCF9F4">${h}</div>`; document.body.style.cssText = 'margin:0;max-width:none;width:1260px';
      for (const s of document.querySelectorAll('#sheet svg')) { const v = s.viewBox.baseVal; if (!v || !v.width) continue; const w = s.getBoundingClientRect(); for (const t of s.querySelectorAll('text')) { const r = t.getBoundingClientRect(); if (r.left < w.left - 1 || r.right > w.right + 1 || r.bottom > w.bottom + 2) miss.push('CUT "' + t.textContent + '" ' + (s.getAttribute('aria-label') || '')); } }
      return miss; }""", [ids, frm])
    await g.wait_for_timeout(400); await (await g.query_selector('#sheet')).screenshot(path=out); return n
for x in run(f, (1270, 1000)): print(x)
