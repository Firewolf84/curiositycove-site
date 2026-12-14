#!/usr/bin/env python3
"""Draws the icons for the games in games/<id>/icons/ (icon-192, icon-512, apple-touch-icon, og).
Needs Playwright with Chrome; run by hand after changing the art:  python3 tools/make_game_icons.py [id ...]
"""
import asyncio, os
from playwright.async_api import async_playwright

SITE = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
FONT = "file://" + os.path.join(SITE, "play", "fonts", "Baloo2-800.ttf")
INK = "#3A2942"

ART = {
    "tables": dict(bg="#4A84A6", title="Times Table Tide", sub="Times tables for ages 7 to 12", emo="🌊 ✖️ ➗ 🐚 🏰", svg=f"""
      <circle cx="256" cy="256" r="196" fill="#ffffff" opacity=".22"/>
      <path d="M40 360 Q 104 320 168 360 T 296 360 T 424 360 T 552 360 V 520 H 40 Z" fill="#4fc3ff" stroke="{INK}" stroke-width="10"/>
      <path d="M40 410 Q 104 375 168 410 T 296 410 T 424 410 T 552 410 V 520 H 40 Z" fill="#2f5bea" opacity=".55"/>
      <text x="256" y="300" text-anchor="middle" font-family="B" font-size="190" fill="#fff" stroke="{INK}" stroke-width="12" paint-order="stroke">7×8</text>"""),
    "shop": dict(bg="#C76B5C", title="Spaza Shop", sub="Money and change for ages 6 to 11", emo="🛒 🪙 💵 🍞 🧃", svg=f"""
      <circle cx="256" cy="256" r="196" fill="#ffffff" opacity=".22"/>
      <g transform="rotate(-12 230 300)"><rect x="70" y="230" width="300" height="160" rx="18" fill="#3f9e5a" stroke="{INK}" stroke-width="12"/>
      <circle cx="220" cy="310" r="46" fill="none" stroke="#ffffff" stroke-width="8" opacity=".7"/>
      <text x="120" y="292" font-family="B" font-size="56" fill="#fff">R10</text></g>
      <circle cx="350" cy="220" r="110" fill="#e9b04a" stroke="{INK}" stroke-width="12"/>
      <circle cx="350" cy="220" r="74" fill="#f6e3a8" stroke="{INK}" stroke-width="6"/>
      <text x="350" y="252" text-anchor="middle" font-family="B" font-size="92" fill="{INK}">R5</text>"""),
    "spell": dict(bg="#4A8E86", title="Spelling Splash", sub="Spelling for ages 5 to 10", emo="🔤 🐱 🚢 🎂 🐠", svg=f"""
      <circle cx="256" cy="256" r="196" fill="#ffffff" opacity=".22"/>
      <g transform="rotate(-10 140 270)"><rect x="66" y="196" width="148" height="148" rx="26" fill="#ffd23f" stroke="{INK}" stroke-width="12"/><text x="140" y="306" text-anchor="middle" font-family="B" font-size="120" fill="{INK}">c</text></g>
      <g><rect x="182" y="150" width="148" height="148" rx="26" fill="#ffd23f" stroke="{INK}" stroke-width="12"/><text x="256" y="262" text-anchor="middle" font-family="B" font-size="120" fill="{INK}">a</text></g>
      <g transform="rotate(10 372 270)"><rect x="298" y="196" width="148" height="148" rx="26" fill="#ffd23f" stroke="{INK}" stroke-width="12"/><text x="372" y="306" text-anchor="middle" font-family="B" font-size="120" fill="{INK}">t</text></g>
      <circle cx="140" cy="410" r="16" fill="#fff" opacity=".8"/><circle cx="196" cy="438" r="10" fill="#fff" opacity=".8"/><circle cx="372" cy="420" r="13" fill="#fff" opacity=".8"/>"""),
    "lingo": dict(bg="#7E6699", title="Lingo Lagoon", sub="Words in 5 languages, ages 5 to 12", emo="🗣️ 🐶 🍎 🎨 🏠", svg=f"""
      <circle cx="256" cy="256" r="196" fill="#ffffff" opacity=".22"/>
      <path d="M70 120 h230 a30 30 0 0 1 30 30 v90 a30 30 0 0 1 -30 30 h-150 l-50 44 v-44 h-30 a30 30 0 0 1 -30 -30 v-90 a30 30 0 0 1 30 -30 z" fill="#ffd23f" stroke="{INK}" stroke-width="12" stroke-linejoin="round"/>
      <text x="185" y="228" text-anchor="middle" font-family="B" font-size="82" fill="{INK}">Hallo!</text>
      <path d="M212 270 h230 a30 30 0 0 1 30 30 v80 a30 30 0 0 1 -30 30 h-30 v44 l-50 -44 h-150 a30 30 0 0 1 -30 -30 v-80 a30 30 0 0 1 30 -30 z" fill="#ffffff" stroke="{INK}" stroke-width="12" stroke-linejoin="round"/>
      <text x="327" y="370" text-anchor="middle" font-family="B" font-size="82" fill="{INK}">Hola!</text>"""),
    "clock": dict(bg="#B98330", title="Clock Cove", sub="Telling the time, ages 6 to 10", emo="🕰️ ☀️ 🌙 🚌 ⏱️", svg=f"""
      <circle cx="256" cy="256" r="196" fill="#ffffff" opacity=".22"/>
      <circle cx="256" cy="262" r="170" fill="#ffffff" stroke="{INK}" stroke-width="14"/>
      {''.join(f'<line x1="{256 + 150 * __import__("math").sin(i * 0.5236):.1f}" y1="{262 - 150 * __import__("math").cos(i * 0.5236):.1f}" x2="{256 + 128 * __import__("math").sin(i * 0.5236):.1f}" y2="{262 - 128 * __import__("math").cos(i * 0.5236):.1f}" stroke="{INK}" stroke-width="10" stroke-linecap="round"/>' for i in range(12))}
      <line x1="256" y1="262" x2="190" y2="200" stroke="#ff7a1a" stroke-width="22" stroke-linecap="round"/>
      <line x1="256" y1="262" x2="352" y2="160" stroke="#2f5bea" stroke-width="14" stroke-linecap="round"/>
      <circle cx="256" cy="262" r="16" fill="{INK}"/>"""),
    "sort": dict(bg="#4F8A66", title="Science Sort", sub="Sort, think and explain, ages 6 to 12", emo="🔬 🐘 🧲 🧊 🦁", svg=f"""
      <circle cx="256" cy="256" r="196" fill="#ffffff" opacity=".22"/>
      <rect x="72" y="300" width="160" height="130" rx="20" fill="#ffd23f" stroke="{INK}" stroke-width="12"/>
      <rect x="280" y="300" width="160" height="130" rx="20" fill="#4fc3ff" stroke="{INK}" stroke-width="12"/>
      <circle cx="152" cy="190" r="62" fill="#7ccf3f" stroke="{INK}" stroke-width="12"/>
      <path d="M152 140 q30 50 0 100 q-30 -50 0 -100 z" fill="#2f9e5b" stroke="{INK}" stroke-width="6"/>
      <polygon points="360,128 420,236 300,236" fill="#ff8a8a" stroke="{INK}" stroke-width="12" stroke-linejoin="round"/>
      <path d="M152 262 v28 M360 250 v40" stroke="{INK}" stroke-width="10" stroke-linecap="round"/>"""),
    "fractions": dict(bg="#C76B5C", title="Fraction Feast", sub="Fractions with Miss Emma, ages 6 to 12", emo="🍕 🍫 🍬 ➕ ⭐", svg=f"""
      <circle cx="256" cy="256" r="196" fill="#ffffff" opacity=".22"/>
      <circle cx="256" cy="256" r="168" fill="#E3B26B" stroke="{INK}" stroke-width="14"/>
      <path d="M256 256 L256 100 A156 156 0 0 1 412 256 Z" fill="#F58E7C" stroke="{INK}" stroke-width="10" stroke-linejoin="round"/>
      <path d="M256 256 L412 256 A156 156 0 0 1 256 412 Z" fill="#F58E7C" stroke="{INK}" stroke-width="10" stroke-linejoin="round"/>
      <path d="M256 256 L256 412 A156 156 0 0 1 100 256 Z" fill="#F58E7C" stroke="{INK}" stroke-width="10" stroke-linejoin="round"/>
      <path d="M256 256 L100 256 A156 156 0 0 1 256 100 Z" fill="#FFF8EC" stroke="{INK}" stroke-width="10" stroke-linejoin="round"/>
      <circle cx="320" cy="190" r="14" fill="#C2453A"/><circle cx="330" cy="320" r="14" fill="#C2453A"/><circle cx="190" cy="330" r="14" fill="#C2453A"/>
      <text x="178" y="212" text-anchor="middle" font-family="B" font-size="72" fill="{INK}">¾</text>"""),
    "keys": dict(bg="#2F7FA8", title="Fish Keys", sub="Touch typing for ages 6 to 12", emo="🐟 ⌨️ 🫧 🐠 🌊", svg=f"""
      <circle cx="256" cy="256" r="196" fill="#ffffff" opacity=".22"/>
      <path d="M150 256 L52 168 Q80 256 52 344 Z" fill="#E67E22" stroke="{INK}" stroke-width="12" stroke-linejoin="round"/>
      <path d="M230 150 Q280 80 340 150 Z" fill="#E67E22" stroke="{INK}" stroke-width="12" stroke-linejoin="round"/>
      <ellipse cx="290" cy="256" rx="168" ry="108" fill="#FF9F43" stroke="{INK}" stroke-width="12"/>
      <circle cx="398" cy="226" r="24" fill="#fff" stroke="{INK}" stroke-width="8"/><circle cx="404" cy="226" r="11" fill="{INK}"/>
      <rect x="206" y="186" width="140" height="140" rx="28" fill="#fff" stroke="{INK}" stroke-width="10"/>
      <rect x="213" y="294" width="126" height="26" rx="10" fill="#E58A2E"/>
      <text x="276" y="296" text-anchor="middle" font-family="B" font-size="112" fill="{INK}">F</text>
      <circle cx="120" cy="120" r="18" fill="#fff" opacity=".8"/><circle cx="160" cy="80" r="11" fill="#fff" opacity=".8"/><circle cx="420" cy="420" r="15" fill="#fff" opacity=".8"/>"""),
    "count": dict(bg="#5E9C4C", title="Counting Garden", sub="Counting for ages 3 to 5", emo="🌻 🍎 🐞 🦆 ⭐", svg=f"""
      <circle cx="256" cy="256" r="196" fill="#ffffff" opacity=".22"/>
      {''.join(f'<circle cx="{x}" cy="{y}" r="58" fill="#E53935" stroke="{INK}" stroke-width="11"/><path d="M{x} {y - 56} q 6 -26 26 -34" fill="none" stroke="{INK}" stroke-width="9" stroke-linecap="round"/><ellipse cx="{x + 26}" cy="{y - 74}" rx="20" ry="11" fill="#7ccf3f" stroke="{INK}" stroke-width="6" transform="rotate(-25 {x + 26} {y - 74})"/>' for x, y in ((150, 190), (362, 190), (256, 330)))}
      <text x="150" y="214" text-anchor="middle" font-family="B" font-size="66" fill="#fff">1</text>
      <text x="362" y="214" text-anchor="middle" font-family="B" font-size="66" fill="#fff">2</text>
      <text x="256" y="354" text-anchor="middle" font-family="B" font-size="66" fill="#fff">3</text>"""),
    "colours": dict(bg="#8E6BB8", title="Rainbow Shapes", sub="Colours and shapes for ages 3 to 5", emo="🌈 🎈 ⭐ 🔺 🟦", svg=f"""
      <circle cx="256" cy="256" r="196" fill="#ffffff" opacity=".22"/>
      <path d="M86 250 A170 170 0 0 1 426 250" fill="none" stroke="#E53935" stroke-width="26"/>
      <path d="M112 250 A144 144 0 0 1 400 250" fill="none" stroke="#FDD835" stroke-width="26"/>
      <path d="M138 250 A118 118 0 0 1 374 250" fill="none" stroke="#1E88E5" stroke-width="26"/>
      <circle cx="146" cy="350" r="74" fill="#E53935" stroke="{INK}" stroke-width="12"/>
      <polygon points="256,236 340,410 172,410" fill="#FDD835" stroke="{INK}" stroke-width="12" stroke-linejoin="round"/>
      <rect x="300" y="284" width="138" height="138" rx="10" fill="#1E88E5" stroke="{INK}" stroke-width="12"/>"""),
    "letters": dict(bg="#C9822B", title="ABC Safari", sub="Letters and sounds for ages 3 to 5", emo="🦁 🍎 ⚽ 🐱 🦓", svg=f"""
      <circle cx="256" cy="256" r="196" fill="#ffffff" opacity=".22"/>
      <g transform="rotate(-8 150 270)"><rect x="70" y="190" width="160" height="160" rx="28" fill="#E53935" stroke="{INK}" stroke-width="12"/><text x="150" y="315" text-anchor="middle" font-family="B" font-size="132" fill="#fff">A</text></g>
      <g transform="rotate(4 270 230)"><rect x="190" y="150" width="160" height="160" rx="28" fill="#FDD835" stroke="{INK}" stroke-width="12"/><text x="270" y="275" text-anchor="middle" font-family="B" font-size="132" fill="{INK}">B</text></g>
      <g transform="rotate(10 370 300)"><rect x="290" y="220" width="160" height="160" rx="28" fill="#43A047" stroke="{INK}" stroke-width="12"/><text x="370" y="345" text-anchor="middle" font-family="B" font-size="132" fill="#fff">C</text></g>"""),
    "memory": dict(bg="#3D8FB0", title="Puzzle Pals", sub="Memory and puzzles for ages 3 to 5", emo="🧩 🃏 🐶 🐱 🌑", svg=f"""
      <circle cx="256" cy="256" r="196" fill="#ffffff" opacity=".22"/>
      <g transform="rotate(-10 150 260)"><rect x="70" y="150" width="160" height="220" rx="24" fill="#ffffff" stroke="{INK}" stroke-width="12"/>
      <path d="M150 300 C 104 268 98 236 112 220 C 126 204 146 210 150 230 C 154 210 174 204 188 220 C 202 236 196 268 150 300 Z" fill="#F06292" stroke="{INK}" stroke-width="8"/></g>
      <g transform="rotate(10 362 260)"><rect x="282" y="150" width="160" height="220" rx="24" fill="#ffffff" stroke="{INK}" stroke-width="12"/>
      <path d="M362 300 C 316 268 310 236 324 220 C 338 204 358 210 362 230 C 366 210 386 204 400 220 C 414 236 408 268 362 300 Z" fill="#F06292" stroke="{INK}" stroke-width="8"/></g>
      <rect x="196" y="250" width="120" height="170" rx="20" fill="#FDD835" stroke="{INK}" stroke-width="12"/>
      <text x="256" y="372" text-anchor="middle" font-family="B" font-size="110" fill="{INK}">?</text>"""),
}


def page(bg, svg, w, h, title=None, sub=None, emo=None):
    style = f"@font-face{{font-family:B;src:url({FONT})}}html,body{{margin:0;width:{w}px;height:{h}px;overflow:hidden;background:{bg}}}"
    if title:
        return (f"<html><head><style>{style}h1{{font:800 86px/1 B;color:#fff;margin:0;text-shadow:0 5px 0 rgba(0,0,0,.18)}}p{{font:800 34px/1.2 B;color:#fff;margin:14px 0}}"
                f".e{{font-size:52px;letter-spacing:6px}}</style></head><body><div style='display:flex;align-items:center;height:{h}px;gap:20px;padding:0 50px'>"
                f"<svg width='500' height='500' viewBox='0 0 512 512'>{svg}</svg><div><h1>{title}</h1><p>{sub}</p><p class='e'>{emo}</p>"
                f"<p style='font-size:26px;opacity:.9'>Curiosity Cove · free, no ads</p></div></div></body></html>")
    return f"<html><head><style>{style}</style></head><body><svg width='{w}' height='{h}' viewBox='0 0 512 512'>{svg}</svg></body></html>"


async def main():
    async with async_playwright() as pw:
        b = await pw.chromium.launch(channel="chrome", args=["--no-sandbox", "--allow-file-access-from-files"])
        import sys
        for gid, a in ART.items():
            if sys.argv[1:] and gid not in sys.argv[1:]: continue
            d = os.path.join(SITE, "games", gid, "icons"); os.makedirs(d, exist_ok=True)
            for name, size in (("icon-512.png", 512), ("icon-192.png", 192), ("apple-touch-icon.png", 180)):
                pg = await b.new_page(viewport={"width": size, "height": size})
                f = f"/tmp/cc_icon_{gid}_{size}.html"; open(f, "w").write(page(a["bg"], a["svg"], size, size))
                await pg.goto("file://" + f); await pg.wait_for_timeout(300)
                await pg.screenshot(path=os.path.join(d, name)); await pg.close()
            pg = await b.new_page(viewport={"width": 1200, "height": 630})
            f = f"/tmp/cc_icon_{gid}_og.html"; open(f, "w").write(page(a["bg"], a["svg"], 1200, 630, a["title"], a["sub"], a["emo"]))
            await pg.goto("file://" + f); await pg.wait_for_timeout(400)
            await pg.screenshot(path=os.path.join(d, "og.png")); await pg.close()
            print("icons for", gid)
        await b.close()

asyncio.run(main())
