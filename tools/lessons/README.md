# Lesson building tools

Small helpers for adding teaching pages to `learn/index.html`. They work on any machine with Python, Node, Playwright and Chrome.
Work files live outside the repo: set `CC_WORK` (default `/home/claude/app`) for sources, `CC_BUILDS` (default `/home/claude/builds`) for finished builds.

| Tool | What it does |
| --- | --- |
| `build.py NEW BASE` | Joins `NEW_a_end.js`, `NEW_b_end.js`, … and puts them into the BASE build (`main` = what is on GitHub now). Runs `NEW_post.py` if it exists. Checks the syntax for Safari 15 and writes the test copy `learn/_tV.html`. |
| `chkmp.js FILE` | Checks the `MPG(...)` pages in a source file: four different options, no `\|` in the text, bold in pairs. |
| `pics.py OUT.png FROM id id …` | Draws the pictures of lessons on one sheet, from page FROM on. A negative FROM draws only the last pages (`-2` = the last two). |
| `starchk.py FILE`, `boldchk.py FILE` | Find stars that are left over after bold and italics, and bold text that looks wrong. |
| `ws.sh "command"` | Starts the local server, runs the command, stops the server. |
| `newpics.py OUT FILE…` | Draws only the pictures that the source files add with `jyPic()`, 32 to a sheet (`OUT1.png`, `OUT2.png`, …). |
| `walk.py cur grade id,id` | Opens every teaching page of the lessons, with the worked example, and reports page errors, text that is wider than the screen and `undefined`. |
| `survey.py cur subj,subj from to` | Pages, characters, examples and pictures of each lesson. |
| `dumpteach.py`, `sp.py id,id`, `used.py "regex"` | Save all teaching text, print lessons, find out whether a story has been used. |
| `voice.py NEW` | Adds the new spoken lines of the lessons in the batch, and the hints and explanations of new quiz questions, to `learn/voice/lines.json`. |
| `chkqm.py NEW BASE` | Checks the `QMORE(...)` questions: options, hints that give the answer away, doubles. |
| `qcount.py GRADEINDEX subj,subj [x]` | How many different quiz questions each lesson has. |
| `voicefirst.py 3 4 5` | Writes `tools/voice_first.json`: the daily robot then records whole lessons of these grade indexes first, core subjects first. |
| `ship.sh NEW PREV "title" "topics"` | Checks that main still holds PREV, runs the quick test, adds the voice lines, opens and merges one pull request. `CC_BODY` replaces the standard text of the pull request. |

A local server must run on port 8765 in the repo root: `python3 -m http.server 8765`.
Never commit test copies (`learn/_t*.html`).

`MPG('id', [[title, text, 'question|right|wrong|wrong', [example, [steps], answer]], …], [picture, picture])` adds pages.
`jyPic('id', pageIndex, () => picture)` gives an older page a picture.
`QMORE('id', [['question|right|wrong|wrong', 'hint', 'why'], …], had)` adds quiz questions with a hint and an explanation; `had` is how many different questions the lesson had.

## The voice robot
The workflow "Daily puzzle and website" records new voice lines for up to 40 minutes after every push, then saves them. Since PR #1134 (28 Dec 2026) it puts the recordings on top of the newest `main`, so a push during the recording no longer makes it fail. Still, every push starts a new round: keep the lessons and their voice lines close together, and don't push small things one by one.
