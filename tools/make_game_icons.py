#!/usr/bin/env python3
"""Draws the icons for the games in games/<id>/icons/ (icon-192, icon-512, apple-touch-icon, og).
Needs Playwright with Chrome; run by hand after changing the art:  python3 tools/make_game_icons.py
"""
import asyncio, os
from playwright.async_api import async_playwright

SITE = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
FONT = "file://" + os.path.join(SITE, "play", "fonts", "Baloo2-800.ttf")
INK = "#1d1a2e"

ART = {
    "tables": dict(bg="#1f8fd6", title="Times Table Tide", sub="Times tables for ages 7 to 12", emo="🌊 ✖️ ➗ 🐚 🏰", svg=f"""
      <circle cx="256" cy="256" r="196" fill="#ffffff" opacity=".22"/>
      <path d="M40 360 Q 104 320 168 360 T 296 360 T 424 360 T 552 360 V 520 H 40 Z" fill="#4fc3ff" stroke="{INK}" stroke-width="10"/>
      <path d="M40 410 Q 104 375 168 410 T 296 410 T 424 410 T 552 410 V 520 H 40 Z" fill="#2f5bea" opacity=".55"/>
      <text x="256" y="300" text-anchor="middle" font-family="B" font-size="190" fill="#fff" stroke="{INK}" stroke-width="12" paint-order="stroke">7×8</text>"""),
    "shop": dict(bg="#e0583a", title="Spaza Shop", sub="Money and change for ages 6 to 11", emo="🛒 🪙 💵 🍞 🧃", svg=f"""
      <circle cx="256" cy="256" r="196" fill="#ffffff" opacity=".22"/>
      <g transform="rotate(-12 230 300)"><rect x="70" y="230" width="300" height="160" rx="18" fill="#3f9e5a" stroke="{INK}" stroke-width="12"/>
      <circle cx="220" cy="310" r="46" fill="none" stroke="#ffffff" stroke-width="8" opacity=".7"/>
      <text x="120" y="292" font-family="B" font-size="56" fill="#fff">R10</text></g>
      <circle cx="350" cy="220" r="110" fill="#e9b04a" stroke="{INK}" stroke-width="12"/>
      <circle cx="350" cy="220" r="74" fill="#f6e3a8" stroke="{INK}" stroke-width="6"/>
      <text x="350" y="252" text-anchor="middle" font-family="B" font-size="92" fill="{INK}">R5</text>"""),
    "spell": dict(bg="#13a39a", title="Spelling Splash", sub="Spelling for ages 5 to 10", emo="🔤 🐱 🚢 🎂 🐠", svg=f"""
      <circle cx="256" cy="256" r="196" fill="#ffffff" opacity=".22"/>
      <g transform="rotate(-10 140 270)"><rect x="66" y="196" width="148" height="148" rx="26" fill="#ffd23f" stroke="{INK}" stroke-width="12"/><text x="140" y="306" text-anchor="middle" font-family="B" font-size="120" fill="{INK}">c</text></g>
      <g><rect x="182" y="150" width="148" height="148" rx="26" fill="#ffd23f" stroke="{INK}" stroke-width="12"/><text x="256" y="262" text-anchor="middle" font-family="B" font-size="120" fill="{INK}">a</text></g>
      <g transform="rotate(10 372 270)"><rect x="298" y="196" width="148" height="148" rx="26" fill="#ffd23f" stroke="{INK}" stroke-width="12"/><text x="372" y="306" text-anchor="middle" font-family="B" font-size="120" fill="{INK}">t</text></g>
      <circle cx="140" cy="410" r="16" fill="#fff" opacity=".8"/><circle cx="196" cy="438" r="10" fill="#fff" opacity=".8"/><circle cx="372" cy="420" r="13" fill="#fff" opacity=".8"/>"""),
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
        for gid, a in ART.items():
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
