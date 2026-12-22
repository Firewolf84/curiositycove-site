"""Puts the "closed" check in the head of every app and game page (see lock.js).
Run it after adding a page: python3 tools/lock_pages.py          To open the site again: python3 tools/lock_pages.py --open
The home page, the privacy pages and daily.json (used by the Robot Lab app) stay public."""
import os, re, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUBLIC = {"index.html", "games/privacy.html", "robot-lab-breakout/index.html", "play/check.html"}
HOSTS = r"^(firewolf84\.github\.io|cove\.test)$"  # add the new domain here, then run this again
RX = re.compile(r'<script id="cc-lock">.*?</script>\n', re.S)
SNIP = ('<script id="cc-lock">(function(){if(!/%s/.test(location.hostname))return;var o=false;try{var a=JSON.parse(localStorage.getItem("curiositycove_acct"))||{},'
        'l=JSON.parse(localStorage.getItem("curiositycove_lock"))||{};o=!!(a.rt&&a.uid&&l.ok===1&&l.uid===a.uid)}catch(e){}window.CC_OK=o;'
        'document.write(\'<script src="%slock.js?v=1"><\\/script>\'+(o?"":\'<body><p style="font:18px sans-serif;padding:24px">Curiosity Cove is closed right now.</p><plaintext hidden>\'))})()</script>\n')
def lock(page, rel):
    page = RX.sub("", page)
    m = re.search(r'<meta charset="?utf-8"?>\n?', page, re.I)  # after the charset, which must stay near the top
    return page[:m.end()] + SNIP % (HOSTS, "../" * rel.count("/")) + page[m.end():]
if __name__ == "__main__":
    n = 0
    for rel in subprocess.check_output(["git", "ls-files", "*.html"], cwd=ROOT, text=True).split():
        if rel in PUBLIC: continue
        p = os.path.join(ROOT, rel); h = open(p, encoding="utf-8", newline="").read()
        w = RX.sub("", h) if "--open" in sys.argv else lock(h, rel)
        if "--open" not in sys.argv: assert w.count('id="cc-lock"') == 1, rel
        if w != h: open(p, "w", encoding="utf-8", newline="").write(w); n += 1
    print("pages changed:", n)
