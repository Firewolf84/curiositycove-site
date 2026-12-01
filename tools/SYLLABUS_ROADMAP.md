# Curiosity Cove learning app: syllabus roadmap

This file drives the scheduled "grow the syllabus" runs. Each run picks the top unfinished item in the backlog, builds it, tests it, ships it and updates this file. Keep it short and current.

## Rules for every change

- The app is one file: `learn/index.html`. Lessons are plain data, added with the helpers already in the file:
  - CAPS lessons: `LC(id, subject, gradeIndex, area, title, emoji, pages, quizBank, realLifeTip, commonMistake)`.
  - Cambridge-only lessons: `LS(...)` (same arguments; `SC(...)` for Cambridge Science).
  - Each page: `[heading, text with **bold**, 'check question|right|wrong|wrong', optional worked example [question, [steps], answer]]`.
  - Quiz bank lines: `'question|right answer|wrong|wrong'` (the right answer always comes first; the app shuffles).
  - Written answers for papers: `WA(lessonId, [[question, model answer, 'keyword/alternative;must-also~mark description', ...]])`, placed after `const wqFor`.
  - New subjects: add to `SUBJ` (with `minG`, `maxG`, `cur`), `SUBJ_NAMES`, `SUBJ_FET_CHOICE` (FET electives), the mixed-practice list (`for (let g = 0; g <= 11; g++) for (const s of [...])`), a `NOTES` entry, and a cover colour in the `.tile.book[data-s=...]` CSS.
  - Art Studio paint-alongs: `PAINT(id, gradeIndex, title, emoji, intro, [[heading, text, check, layers, caption]], bank, tip, mistake)`, with layers from `PL` (sky, sun, moon, clouds, mtn, hills, lake, reflect, mirror, tree/trees, sponge, bushes, flowers, grass, birds, cabin, acacia, aloe). `arts` is Creative Arts (core) in CAPS Grades 7 to 9 and the optional Art Studio in every other year and curriculum.
  - The subject chooser lists subjects not in the app yet (`ELECTIVES_SOON`); remove a name there when you add that subject.
  - Grade index: CAPS Grade N = index N-1. Cambridge index 0 = Primary Stage 2, so Stage N = index N-2.
- Must run on iPad Safari 15 (iOS 16.6): no regex lookbehind, emoji only up to Unicode 14. Check with esbuild `--target=safari15`.
- Never mention CAPS, "Grade", rand or South Africa in Cambridge-only lessons.
- Keep Miss Emma, the 🏠 home button and the age-group looks.
- Facts must be checked against an official source (DBE, Cambridge, Stats SA, SARB). No figures that go out of date unless dated.
- Test with `python3 tools/test_app.py` (needs a local server: `python3 -m http.server 8765` in the repo root and Playwright with Chrome). Zero page errors required.
- Ship: branch, PR, merge straight away (gh api). Then publish `learn/index.html` to the claude.ai artifact `601b0f35-a5d9-4116-97b2-a62710101cd6` (publish_files, index.html only, patch mode).
- Never commit or store the Android signing key, its details file or passwords.

## Regulation watch (check every run, note changes in the log)

- DBE: https://www.education.gov.za (curriculum news, CAPS amendments, ATPs, circulars). Also https://www.eccurriculum.co.za/Circulars.htm for circular titles.
  - 2026 ATPs changed for Mathematics Grades 4, 5, 8, 9 and Natural Sciences (and NS & Tech) Grades 4 to 9. Lessons in those grades still need checking against them.
  - Draft revised History CAPS Grades 4 to 12 (Government Notice 7285, 20 March 2026). Comment closed 19 April 2026. Update History lessons once the final version is gazetted.
  - Circular S13 of 2025: compulsory inclusion of Mathematics as a core subject. Confirm what it means for Mathematical Literacy before building Maths Lit.
  - Circular S9 of 2025: updated CAT and IT CAPS.
  - General Education Certificate (Grade 9): phased in from 2025, full rollout expected by 2027.
- Cambridge: https://www.cambridgeinternational.org (Primary and Lower Secondary "What's new").
  - Digital Literacy curricula updated February 2026 (AI and media literacy).
  - Checkpoint March and May series; Primary Checkpoint Maths 2 x 45 min, Science 2 x 35 min, English 2 x 1 hour; Lower Secondary Maths 2 x 1 hour (March 2027 timetable).

## Backlog (top first)

1. **Art Studio is physical art (user, 1 Dec):** "Show them how to make art. Painting or clay or physical media." Every art lesson teaches the child to make a real piece with real materials; the screen only shows how.
   - Lesson ends with "Show your grown-up" in place of the screen quiz: the parent ticks 3 or 4 simple checks about the actual artwork (from Grade 4, plus a short "talk about your work" question). Marks come from the artwork.
   - Add art forms across the years: drawing and shading, clay and modelling, collage, printmaking (potato/leaf prints, then lino-style), weaving and beadwork, recycled sculpture, mixed media. Cheap household materials, a "you need" list and a printable weekly materials checklist.
   - Optional photo of each finished piece, saved on the device, in a gallery in the Parents area and in the report (portfolio for older children).
   - Convert the 24 existing paint-alongs (v68, v69) to this flow.
2. Art Studio: a third paint-along per year (still life, animals, city at night), and watercolour/acrylic technique lessons. (Second paint-along per year done in v69.)
3. Creative Arts Grade 8 (index 7): 7 lessons across visual arts, music, drama and dance.
4. Creative Arts Grade 9 (index 8): 7 lessons.
5. Economics Grade 11 (index 10): 8 lessons.
6. Economics Grade 12 (index 11): 8 lessons, NSC-style written answers.
7. Check Mathematics Grades 4, 5, 8, 9 lessons against the 2026 ATPs; add or reorder lessons.
8. Check Natural Sciences / NS & Tech Grades 4 to 9 against the 2026 ATPs.
9. Mathematical Literacy Grades 10 to 12 (after confirming Circular S13).
10. Cambridge Digital Literacy Stages 1 to 9 (2026 update: AI, media literacy, online safety).
11. Computer Applications Technology Grades 10 to 12 (updated CAPS, Circular S9 of 2025).
12. Tourism Grades 10 to 12.
13. Consumer Studies Grades 10 to 12.
14. Agricultural Sciences Grades 10 to 12.
15. Visual Arts and Dramatic Arts Grades 10 to 12.
16. isiZulu First Additional Language Grades 1 to 6.
17. Written answers (WA) for any lesson in Grade 4+ that has none.
18. Cambridge Wellbeing and Humanities frameworks.
19. Cambridge families see some shared lessons with South African content (rand finance examples, South African history in the optional History & Geography). Decide per lesson whether to add a Cambridge version; CAPS-only lessons go in `CAPS_ONLY_IDS`.

## Log

- 2026-12-01 (v69): Second Art Studio paint-along for every year (starry night, snowy day, seaside, autumn trees, Karoo, misty morning, rainy street, sunset waves, Drakensberg in winter, moonlight values, expressive colour, abstraction), with quizzes and written answers. Paused here at the user's request.

- 2026-12-01 (v68): Art Studio in every year: 12 paint-along landscapes (Grade 1 sponge trees to Grade 12 portfolio), each step shown on a painted canvas, with quizzes and written answers. The subject chooser now lists subjects a child could take at each level that are not in the app yet (CAPS NSC electives, Cambridge options). Scheduled task "Grow the learning app syllabus" runs Tuesdays and Fridays at 21:43 SA time.

- 2026-12-01 (v67): Added Creative Arts Grade 7 (7 lessons) and Economics Grade 10 (8 lessons) with quizzes, written answers and teaching notes. Practice papers now work towards the next real exam in each year (Grade 3/6 year-end, GEC, NSC; Cambridge Checkpoint, IGCSE, AS/A Level). Senior Phase and FET papers rebalanced towards working and explaining, with a suggested time. Added `tools/test_app.py` and hid the CAPS subject-choice lesson from Cambridge families.
