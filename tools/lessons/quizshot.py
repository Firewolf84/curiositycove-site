#!/usr/bin/env python3
"""quizshot.py CUR GRADEINDEX LESSONID OUT.png [N] : opens a quiz of a lesson as a child, takes the hint, answers wrongly, then correctly, and draws the three screens"""
import sys
from common import *
cur, gi, id, out = sys.argv[1], int(sys.argv[2]), sys.argv[3], sys.argv[4]


async def f(g):
    await g.evaluate("([cur, grade]) => { const S = __S(); S.profiles = [{ id: 'q', name: 'T', av: 'x', cur, grade, skills: {}, history: [], assess: [] }]; S.active = 'q'; }", [cur, gi])
    await g.evaluate("(id) => { const old = __G[id]; let n = 0; __G[id] = () => { for (let i = 0; i < 80; i++) { const q = old(); const t = String(q.form || '').replace(/^(mc|tf):/, '').split('|')[0]; if (q.form && q.form.startsWith('mc') && __QX[t]) return q; } return old(); }; __SQ(__AB(id)); __G[id] = old; }", id)
    await g.wait_for_timeout(500)
    await g.click('[data-act=qhint]'); await g.wait_for_timeout(400); await g.screenshot(path=out.replace('.png', '1.png'))
    for want, k in ((False, 2), (True, 3)):
        await g.evaluate("(want) => { const q = __RUN().qs[__RUN().i]; const i = q.options.findIndex(o => (String(o.val) === String(q.answer)) === want); document.querySelectorAll('[data-act=ans],[data-act=answer],.opts button,.options button')[i].click(); }", want)
        await g.wait_for_timeout(900); await g.screenshot(path=out.replace('.png', f'{k}.png'))
run(f, (820, 900))
