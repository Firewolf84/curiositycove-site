"""Puts the "closed" check in the head of every app and game page (see lock.js).
Run it after adding a page: python3 tools/lock_pages.py          To open the site again: python3 tools/lock_pages.py --open
The home page, the privacy pages and daily.json (used by the Robot Lab app) stay public."""
import os, re, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUBLIC = {"index.html", "games/privacy.html", "robot-lab-breakout/index.html", "play/check.html"}
HOSTS = r"^(firewolf84\.github\.io|cove\.test)$"  # add the new domain here, then run this again
RX = re.compile(r'<script id="cc-lock">.*?</script>\n', re.S)
# A sign-in lasts for one visit: this tab, or a tab opened while another one is still open (cc_beat), and never after 30 minutes away (cc_seen).
SESS = ('var o=false,L=localStorage,n=Date.now();try{var a=JSON.parse(L.getItem("curiositycove_acct"))||{},l=JSON.parse(L.getItem("curiositycove_lock"))||{},T=String(l.t);'
        'o=!!(a.rt&&a.uid&&l.ok===1&&l.uid===a.uid&&n-(+L.getItem("cc_seen")||0)<18e5&&(sessionStorage.getItem("cc_open")===T||n-(+L.getItem("cc_beat")||0)<7e4));if(o)sessionStorage.setItem("cc_open",T)}catch(e){o=false}')
SNIP = ('<script id="cc-lock">(function(){if(!/%s/.test(location.hostname))return;' + SESS + 'window.CC_OK=o;'
        'document.write(\'<script src="%slock.js?v=2"><\\/script>\'+(o?"":\'<body><p style="font:18px sans-serif;padding:24px">Curiosity Cove is closed right now.</p><plaintext hidden>\'))})()</script>\n')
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
