#!/usr/bin/env python3
"""Builds the learning games in games/<id>/ from the sources in tools/games/.

Sources for each game: tools/games/kit.css + kit.js (shared), tools/games/<id>.css, <id>.js and, if it
exists, <id>.json (game data, inlined as DATA). Output: games/<id>/index.html (one self-contained page),
sw.js (offline support), manifest.webmanifest and, for games that talk, voice/lines.json: every line the
game reads aloud, keyed by the same FNV-1a hash the page uses. Record missing lines with
  CC_VOICE_DIR=games/<id>/voice python3 tools/make_free_voices.py --lang en --only-missing
(the daily robot does this). Icons come from tools/make_game_icons.py (needs Chrome, run by hand).

Run:  python3 tools/build_games.py [id ...]
"""
import hashlib, json, os, sys

TOOLS = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.join(TOOLS, "..")
SRC = os.path.join(TOOLS, "games")
BASE = "https://firewolf84.github.io/curiositycove-site/games/"
FONTS = ["Baloo2-700.ttf", "Baloo2-800.ttf", "Nunito-400.ttf", "Nunito-700.ttf", "Nunito-800.ttf"]

GAMES = {
    "tables": dict(title="Times Table Tide", short="Table Tide", emoji="🌊", theme="#1f8fd6", bg="#eef8ff", voice=False,
                   desc="Times Table Tide: free times-table and division practice for ages 7 to 12. Tricky facts come back until they stick, "
                        "with a trick for every mistake and a fact map for grown-ups. No ads, no sign-up."),
    "shop": dict(title="Spaza Shop", short="Spaza Shop", emoji="🛒", theme="#e0583a", bg="#fff4e8", voice=True,
                 desc="Spaza Shop: a free money game for ages 6 to 11. Count coins, pay and give change in rand and cents "
                      "with pretend South African money. No ads, no sign-up."),
    "spell": dict(title="Spelling Splash", short="Spelling", emoji="🔤", theme="#13a39a", bg="#eafaf7", voice=True,
                  desc="Spelling Splash: a free spelling game for ages 5 to 10. Listen to a word, build it from letter tiles "
                       "and learn the spelling patterns, from cat to beautiful. No ads, no sign-up."),
}

ERRBOX = ("<script>window.onerror=function(m,s,l){try{var d=document.getElementById('jserr');if(!d){d=document.createElement('div');d.id='jserr';"
          "d.style.cssText='position:fixed;left:8px;right:8px;bottom:8px;z-index:99;background:#fff3cd;color:#1d1a2e;border:3px solid #1d1a2e;"
          "border-radius:12px;padding:10px;font:14px/1.4 sans-serif';(document.body||document.documentElement).appendChild(d)}"
          "d.textContent='Oops, the game hit a problem on this device. Please send a screenshot of this message to Curiosity Cove: '+m+' (line '+l+')'}catch(x){}};</script>")


def vhash(t):
    """FNV-1a over UTF-16 code units, the same as vhash() in the games."""
    t = t.strip(); h = 0x811c9dc5; b = t.encode("utf-16-le")
    for i in range(0, len(b), 2):
        h = ((h ^ (b[i] | b[i + 1] << 8)) * 16777619) & 0xffffffff
    return f"{h:08x}"


def read(name):
    p = os.path.join(SRC, name)
    return open(p, encoding="utf-8").read() if os.path.exists(p) else ""


def voice_lines(gid, data):
    """Everything the game can read aloud."""
    out = list(data.get("voice", []))
    if gid == "spell":
        for s in data["sets"]:
            out += [s["intro"]] + [w[0] for w in s["words"]] + [w[2] for w in s["words"]]
    if gid == "shop":
        for st in data["stages"]:
            out += [st["say"], st["how"]]
    return sorted({t.strip() for t in out if t and t.strip()})


def build(gid):
    g = GAMES[gid]
    out = os.path.join(SITE, "games", gid)
    os.makedirs(os.path.join(out, "icons"), exist_ok=True)
    data_txt = read(gid + ".json")
    data = json.loads(data_txt) if data_txt else {}
    meta = {"id": gid, "title": g["title"], "voice": g["voice"]}
    js = ("(function () {\n'use strict';\n" + (f"var DATA = {json.dumps(data, ensure_ascii=False, separators=(',', ':'))};\n" if data else "") +
          read("kit.js") + "\n" + read(gid + ".js") + "\n})();")
    css = read("kit.css") + "\n" + read(gid + ".css")
    page = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{g['title']}</title>
<meta name="description" content="{g['desc']}">
<meta name="theme-color" content="{g['theme']}">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" type="image/png" sizes="192x192" href="icons/icon-192.png">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="{g['short']}">
<meta property="og:title" content="{g['title']}"><meta property="og:description" content="{g['desc']}"><meta property="og:image" content="{BASE}{gid}/icons/og.png"><meta property="og:url" content="{BASE}{gid}/">
{ERRBOX}
<style>
{css}
</style>
</head>
<body>
<div id="app"><p style="text-align:center;padding:60px 20px;font:700 20px sans-serif">{g['emoji']}<br>Loading {g['title']}…</p></div>
<script>window.GAME_META = {json.dumps(meta, ensure_ascii=False)};</script>
<script>
{js}
</script>
</body>
</html>
"""
    open(os.path.join(out, "index.html"), "w", encoding="utf-8").write(page)
    ver = hashlib.sha1(page.encode("utf-8")).hexdigest()[:10]
    files = ["./", "index.html", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png"] + ["../../play/fonts/" + f for f in FONTS]
    sw = f"""// {g['title']} offline support (built by tools/build_games.py)
const CACHE = "cc-{gid}-{ver}";
const VOICE = "cc-{gid}-voice";
const FILES = {json.dumps(files)};
self.addEventListener("install", e => {{ e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); }});
self.addEventListener("activate", e => {{ e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("cc-{gid}-") && k !== CACHE && k !== VOICE).map(k => caches.delete(k)))).then(() => self.clients.claim())); }});
self.addEventListener("fetch", e => {{
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  if (e.request.mode === "navigate" || url.pathname.endsWith("/") || url.pathname.endsWith(".html") || url.pathname.endsWith(".json")) {{
    e.respondWith(fetch(e.request).then(r => {{ if (r.ok && !r.redirected) {{ const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }} return r; }})
      .catch(() => caches.match(e.request, {{ignoreSearch: true}}).then(h => h || (url.pathname.endsWith(".json") ? new Response("{{}}", {{headers: {{"Content-Type": "application/json"}}}}) : caches.match("index.html")))));
    return;
  }}
  if (url.pathname.endsWith(".mp3")) {{
    e.respondWith(caches.open(VOICE).then(c => c.match(e.request).then(h => h || fetch(e.request).then(r => {{ if (r.ok) c.put(e.request, r.clone()); return r; }}))));
    return;
  }}
  e.respondWith(caches.match(e.request).then(h => h || fetch(e.request)));
}});
"""
    open(os.path.join(out, "sw.js"), "w", encoding="utf-8").write(sw)
    man = {"name": g["title"], "short_name": g["short"], "description": g["desc"], "start_url": "./", "scope": "./", "display": "standalone",
           "background_color": g["bg"], "theme_color": g["theme"],
           "icons": [{"src": "icons/icon-192.png", "sizes": "192x192", "type": "image/png"}, {"src": "icons/icon-512.png", "sizes": "512x512", "type": "image/png"},
                     {"src": "icons/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}]}
    json.dump(man, open(os.path.join(out, "manifest.webmanifest"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    if g["voice"]:
        vd = os.path.join(out, "voice"); os.makedirs(vd, exist_ok=True)
        lines = {vhash(t): t for t in voice_lines(gid, data)}
        json.dump(lines, open(os.path.join(vd, "lines.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0, sort_keys=True)
        have = {h: 1 for h in lines if os.path.exists(os.path.join(vd, h + ".mp3"))}
        for f in os.listdir(vd):  # drop recordings nothing reads any more
            if f.endswith(".mp3") and f[:-4] not in lines: os.remove(os.path.join(vd, f))
        json.dump(have, open(os.path.join(vd, "index.json"), "w"), separators=(",", ":"))
        print(f"{gid}: {len(lines)} voice lines, {len(have)} recorded")
    print(f"built games/{gid}/ ({len(page) // 1024} KB)")


if __name__ == "__main__":
    for gid in (sys.argv[1:] or [k for k in GAMES if os.path.exists(os.path.join(SRC, k + ".js"))]):
        build(gid)
