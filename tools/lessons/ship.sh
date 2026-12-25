#!/bin/bash
# ship.sh NEW PREV "title" "topics" : see README.md
set -e
R=Firewolf84/curiositycove-site; W=${CC_WORK:-/home/claude/app}; B=${CC_BUILDS:-/home/claude/builds}; T=$(cd "$(dirname "$0")" && pwd); cd "$T/../.."
git fetch -q origin main; git show origin/main:learn/index.html | cmp -s - "$B/$2.html" || { echo "MAIN CHANGED since $2: stop"; exit 1; }
pr() { local n; n=$(gh api repos/$R/pulls -f title="$2" -f head="$1" -f base=main -F body=@"$3" --jq .number); local m=; for i in 1 2 3 4 5; do sleep 4; m=$(gh api -X PUT repos/$R/pulls/$n/merge -f merge_method=merge --jq .merged 2>/dev/null | head -1 || true); [ "$m" = true ] && break; done; echo "PR $n merged $m"; }
git checkout -q -B "$1" origin/main; cp "$W/index.html" learn/index.html
E=$(timeout 400 python3 -u tools/test_app.py --quick 2>&1 | grep -E "ERROR|errors [0-9]" | tail -5); echo "$E"; [ "$(echo "$E" | tail -1)" = "errors 0" ]
cp learn/index.html "$B/$1.html"; echo "$1 — $3" >> tools/SYLLABUS_ROADMAP.md
BODY=${CC_BODY:-Every lesson gets new teaching pages, each with a worked example, a check question and a picture. Older pages of these lessons that had no picture have one now.}
printf '%s: %s.\n\n%s\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n' "$3" "$4" "$BODY" > /tmp/_b.md
git add learn/index.html tools/SYLLABUS_ROADMAP.md tools/lessons; git commit -qm "$1: $3"; git push -q origin "$1" 2>&1 | grep -v "^remote:" || true; pr "$1" "$1: $3" /tmp/_b.md
git fetch -q origin main; git show origin/main:learn/index.html | cmp - "$B/$1.html" && echo MATCH
git checkout -q -B "cc-voice-$1" origin/main; python3 "$T/voice.py" "$1"; git add learn/voice/lines.json
if ! git diff --cached --quiet; then git commit -qm "Voice lines for $1"; git push -q origin "cc-voice-$1" 2>&1 | grep -v "^remote:" || true; echo "New spoken lines for $1. The daily robot records them." > /tmp/_b.md; pr "cc-voice-$1" "Voice lines for $1" /tmp/_b.md; fi
git fetch -q origin main; git checkout -q main; git reset -q --hard origin/main; date
