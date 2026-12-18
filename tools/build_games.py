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
    "tables": dict(title="Times Table Tide", short="Table Tide", emoji="🌊", theme="#4A84A6", bg="#FCF9F4", voice=True,
                   desc="Times Table Tide: free times-table and division practice for ages 7 to 12. Tricky facts come back until they stick, "
                        "with a trick for every mistake and a fact map for grown-ups. No ads, no sign-up."),
    "shop": dict(title="Spaza Shop", short="Spaza Shop", emoji="🛒", theme="#C76B5C", bg="#FCF9F4", voice=True,
                 desc="Spaza Shop: a free money game for ages 6 to 11. Count coins, pay and give change in rand and cents "
                      "with pretend South African money. No ads, no sign-up."),
    "lingo": dict(title="Lingo Lagoon", short="Lingo Lagoon", emoji="🗣️", theme="#7E6699", bg="#FCF9F4", voice=True,
                  desc="Lingo Lagoon: a free picture-word game for ages 5 to 12 in Afrikaans, Spanish, French, Portuguese and Mandarin, "
                       "with every word read by a free native voice. No ads, no sign-up."),
    "clock": dict(title="Clock Cove", short="Clock Cove", emoji="🕰️", theme="#B98330", bg="#FCF9F4", voice=True,
                  desc="Clock Cove: a free telling-the-time game for ages 6 to 10, from o'clock to 24-hour time and how long things take, "
                       "taught step by step by Miss Emma. No ads, no sign-up."),
    "sort": dict(title="Science Sort", short="Science Sort", emoji="🔬", theme="#4F8A66", bg="#FCF9F4", voice=True,
                 desc="Science Sort: a free science game for ages 6 to 12. Sort living things, animal groups, South African habitats, "
                      "materials and food chains, and hear why each answer is right. No ads, no sign-up."),
    "fractions": dict(title="Fraction Feast", short="Fractions", emoji="🍕", theme="#C76B5C", bg="#FCF9F4", voice=True,
                      desc="Fraction Feast: a free fractions game for ages 6 to 12. Share pizzas, chocolate and sweets fairly, from halves "
                           "to adding fractions with different denominators, taught step by step by Miss Emma. No ads, no sign-up."),
    "spell": dict(title="Spelling Splash", short="Spelling", emoji="🔤", theme="#4A8E86", bg="#FCF9F4", voice=True,
                  desc="Spelling Splash: a free spelling game for ages 5 to 10. Listen to a word, build it from letter tiles "
                       "and learn the spelling patterns, from cat to beautiful. No ads, no sign-up."),
    # ages 3 to 5: these also include tots.css and tots.js (shared toddler screens); data from tools/games/make_little.py
    "count": dict(title="Counting Garden", short="Counting", emoji="🌻", theme="#5E9C4C", bg="#FCF9F4", voice=True, tots=True,
                  desc="Counting Garden: a free counting game for ages 3 to 5. Tap and count, how many, find the number, more and fewer, "
                       "with every instruction read aloud by Miss Emma. No reading needed, no ads, no sign-up."),
    "colours": dict(title="Rainbow Shapes", short="Rainbow", emoji="🌈", theme="#8E6BB8", bg="#FCF9F4", voice=True, tots=True,
                    desc="Rainbow Shapes: a free colours and shapes game for ages 3 to 5. Find the colour, find the shape, big and small "
                         "and colour buckets, read aloud by Miss Emma. No reading needed, no ads, no sign-up."),
    "letters": dict(title="ABC Safari", short="ABC Safari", emoji="🦁", theme="#C9822B", bg="#FCF9F4", voice=True, tots=True,
                    desc="ABC Safari: a free letters and sounds game for ages 3 to 5. Meet the letters, find the letter, first sounds "
                         "and big and small letters, read aloud by Miss Emma. No ads, no sign-up."),
    "memory": dict(title="Puzzle Pals", short="Puzzle Pals", emoji="🧩", theme="#3D8FB0", bg="#FCF9F4", voice=True, tots=True,
                   desc="Puzzle Pals: free memory and puzzle games for ages 3 to 5. Find the pairs, shadow match, odd one out and "
                        "what comes next, read aloud by Miss Emma. No reading needed, no ads, no sign-up."),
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


LANGS = ("af", "es", "fr", "pt", "zh")


def learn_voice():
    """The learning app's recordings: {hash: text} for lines that have an mp3."""
    vd = os.path.join(SITE, "learn", "voice")
    try:
        lines = json.load(open(os.path.join(vd, "lines.json"), encoding="utf-8"))
        idx = json.load(open(os.path.join(vd, "index.json"), encoding="utf-8"))
    except FileNotFoundError:
        return {}
    return {h: t for h, t in lines.items() if h in idx and os.path.exists(os.path.join(vd, h + ".mp3"))}


def prepare(gid, data):
    """Game-specific data added at build time. Lingo: words the learning app already recorded are played from
    learn/voice (DATA.ext maps the game's line hash to the learning app's), so only new words are recorded."""
    if gid != "lingo":
        return data, []
    have, ext, todo = learn_voice(), {}, []
    for t in data["topics"]:
        for w in t["words"]:
            for lg in LANGS:
                line = lg + ":" + w[lg]
                hit = None
                for v in (w[lg], w[lg][:1].upper() + w[lg][1:], w[lg].lower()):
                    h = vhash(lg + ":" + v)
                    if h in have:
                        hit = h; break
                if hit:
                    ext[vhash(line)] = hit
                else:
                    todo.append(line)
    data = dict(data); data["ext"] = ext
    return data, todo


def voice_lines(gid, data, extra=()):
    """Everything the game can read aloud."""
    out = list(data.get("voice", [])) + list(extra)
    for key in ("lesson", "lessons", "explain"):
        v = data.get(key)
        if isinstance(v, list): out += v
        if isinstance(v, dict):
            for x in v.values(): out += x if isinstance(x, list) else [x]
    if gid == "tables":
        out += tables_tip_lines(data)
    for st in data.get("stages", []):
        if isinstance(st, dict):
            out += st.get("lesson", []) + st.get("sayx", [])
    for st in data.get("sets", []):
        out += st.get("lesson", [])
    for r in data.get("rounds", []):
        out += r.get("lesson", []) + [it[3] for it in r.get("items", [])]
    if gid == "spell":
        for s in data["sets"]:
            out += [s["intro"]] + [w[0] for w in s["words"]] + [w[2] for w in s["words"]]
    if gid == "shop":
        for st in data["stages"]:
            out += [st["say"]]
    return sorted({t.strip() for t in out if t and t.strip()})


def tip_text(tips, a, b):
    """The spoken trick for a × b (same text as tipFor() in tables.js, without the HTML)."""
    ease = [1, 10, 2, 5, 11, 4, 9, 3, 6, 8, 12, 7]
    t = a if ease.index(a) <= ease.index(b) else b
    o = b if t == a else a
    key = ("11a" if o <= 9 else "11b") if t == 11 else str(t)
    p = a * b
    s = tips[key].format(o=o, p=p, o2=o * 2, o4=o * 4, o5=o * 5, o10=o * 10)
    if p == 56:
        s += tips["m56"]
    return f"{a} × {b} = {p}. " + s


def tables_tip_lines(data):
    tips, out = data.get("tips"), []
    if not tips: return out
    for a in range(1, 13):
        for b in range(1, 13):
            out.append(tip_text(tips, a, b))
            out.append(tips["div"].format(x=a * b, y=b, r=a))
    return out


def teacher_voice():
    """games/teacher/voice: Miss Emma's everyday lines, shared by every game."""
    vd = os.path.join(SITE, "games", "teacher", "voice"); os.makedirs(vd, exist_ok=True)
    talk = json.loads(read("teacher.json"))["talk"]
    lines = {vhash(t): t for v in talk.values() for t in v}
    json.dump(lines, open(os.path.join(vd, "lines.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0, sort_keys=True)
    for f in os.listdir(vd):
        if f.endswith(".mp3") and f[:-4] not in lines: os.remove(os.path.join(vd, f))
    have = {h: 1 for h in lines if os.path.exists(os.path.join(vd, h + ".mp3"))}
    json.dump(have, open(os.path.join(vd, "index.json"), "w"), separators=(",", ":"))
    print(f"teacher: {len(lines)} voice lines, {len(have)} recorded")


def build(gid):
    g = GAMES[gid]
    out = os.path.join(SITE, "games", gid)
    os.makedirs(os.path.join(out, "icons"), exist_ok=True)
    data_txt = read(gid + ".json")
    data = json.loads(data_txt) if data_txt else {}
    data, extra = prepare(gid, data)
    meta = {"id": gid, "title": g["title"], "voice": g["voice"]}
    teach = json.loads(read("teacher.json"))
    js = ("(function () {\n'use strict';\n" + f"var TEACH = {json.dumps(teach, ensure_ascii=False, separators=(',', ':'))};\n" +
          (f"var DATA = {json.dumps(data, ensure_ascii=False, separators=(',', ':'))};\n" if data else "") +
          read("kit.js") + "\n" + (read("tots.js") + "\n" if g.get("tots") else "") + read(gid + ".js") + "\n})();")
    css = read("kit.css") + "\n" + (read("tots.css") + "\n" if g.get("tots") else "") + read(gid + ".css")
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
const VOICE = "cc-{gid}-voice-bella";  // renamed when the English voice changed (18 Dec 2026), so phones drop the old recordings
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
        lines = {vhash(t): t for t in voice_lines(gid, data, extra)}
        json.dump(lines, open(os.path.join(vd, "lines.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0, sort_keys=True)
        have = {h: 1 for h in lines if os.path.exists(os.path.join(vd, h + ".mp3"))}
        for f in os.listdir(vd):  # drop recordings nothing reads any more
            if f.endswith(".mp3") and f[:-4] not in lines: os.remove(os.path.join(vd, f))
        json.dump(have, open(os.path.join(vd, "index.json"), "w"), separators=(",", ":"))
        print(f"{gid}: {len(lines)} voice lines, {len(have)} recorded")
    print(f"built games/{gid}/ ({len(page) // 1024} KB)")


if __name__ == "__main__":
    teacher_voice()
    for gid in (sys.argv[1:] or [k for k in GAMES if os.path.exists(os.path.join(SRC, k + ".js"))]):
        build(gid)
