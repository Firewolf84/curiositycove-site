import asyncio, json, os, sys
from playwright.async_api import async_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
WORK = os.environ.get('CC_WORK', '/home/claude/app'); BUILDS = os.environ.get('CC_BUILDS', '/home/claude/builds')
TV = os.path.join(ROOT, 'learn', '_tV.html'); URL = 'http://localhost:8765/learn/_tV.html'
LAST = "if (S.active && P()) screen = 'home';"
HOOK = LAST + " window.__go = go; window.__S = () => S; window.__AF = actsFor; window.__TE = () => TEACH; window.__IL = illFor; window.__ACTS = () => ACTS; window.__CTX = () => ctx; window.__R = () => render(); window.__vx = { voxAllLines, voxSplit, vhash }; window.__G = G; window.__QX = QX; window.__SQ = startQuiz; window.__RUN = () => run; window.__AB = actBy;"


def test_copy(src):
    s = open(src, encoding='utf-8').read(); assert s.count(LAST) == 1
    open(TV, 'w', encoding='utf-8').write(s.replace(LAST, HOOK))


def run(fn, size=(820, 1180)):
    async def m():
        async with async_playwright() as p:
            b = await p.chromium.launch(channel='chrome', args=['--no-sandbox'])
            g = await b.new_page(viewport={'width': size[0], 'height': size[1]})
            # nothing outside the test server is needed: refuse it at once
            await g.route('**/*', lambda r: r.continue_() if r.request.url.startswith(('http://localhost', 'data:', 'blob:')) else r.abort())
            await g.goto(URL); await g.wait_for_timeout(1200)
            try: return await fn(g)
            finally: await b.close()
    return asyncio.run(m())
