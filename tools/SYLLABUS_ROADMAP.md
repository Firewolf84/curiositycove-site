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
  - Full exam papers: add `EXAM['caps:3:maths']`-style objects (see v70 in learn/index.html, search `EXAM[`). Keep marks per content area to the CAPS weighting and the Cambridge assessment structure; every question needs a memo line where marking is not obvious.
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
  - Draft revised History CAPS Grades 4 to 12 (Government Notice 7285, 20 March 2026). Comment was extended by 30 days into May 2026 (EWN, 20 April 2026). No final version found on 8 Dec 2026. Update History lessons once the final version is gazetted.
  - Circular S19 of 2025 (11 Dec 2025): 2023/2024 ATPs kept for 2026 except CAT, IT, Maths Grades 4-5 and 8-9 and NS / NS&Tech Grades 4-9. Maths topics cut during Covid are coming back ahead of TIMSS 2027. The 2026 Grade 4 Maths ATP adds probability in Term 3 and has no decimal fractions or prime numbers.
  - Draft notice (Gazette 54853, GN 7598, 19 June 2026): repeal of the proviso letting external practical music exams (ABRSM, Trinity, Unisa) count for NSC Music from 1 Jan 2027. Matters only if FET Music is added.
  - Circular S13 of 2025: compulsory inclusion of Mathematics as a core subject. Confirm what it means for Mathematical Literacy before building Maths Lit.
  - Circular S9 of 2025: updated CAT and IT CAPS.
  - General Education Certificate (Grade 9): phased in from 2025, full rollout expected by 2027.
  - Checked 1 Jan 2027: no new CAPS, ATP, circular or exam change found. The repeal of the proviso on external practical music exams (GN 7556, Gazette 54783, 5 June 2026, https://www.gov.za/sites/default/files/gcis_document/202606/54783gon7556.pdf) was proposed to take effect today, 1 January 2027; no final gazette found, and it matters only if FET Music is added. DBE draft CAPS for 13 new Grade 8 and 9 three-stream subjects (https://www.education.gov.za/DraftCAPSfor3streammodel.aspx) and draft Coding and Robotics CAPS Grades R-9 (https://www.education.gov.za/DraftCapsCodingRobotics.aspx) are still drafts for comment. Revised History CAPS still not gazetted. Tourism Grade 10 Term 3 content checked against the CAPS Tourism FET document (https://www.education.gov.za/Portals/0/CD/National%20Curriculum%20Statements%20and%20Vocational/CAPS%20FET%20_%20TOURISM%20_%20GR%2010-12%20Web_1FAC.pdf).
  - Checked 29 Dec 2026: no new CAPS, ATP, circular or exam change. New: the Minister inaugurated a Curriculum Ministerial Project Committee (CMPC) on 20 November 2026 for two years, to oversee the review and streamlining of curriculum policies (https://www.education.gov.za/ArchivedDocuments/ArchivedArticles/CurriculumMinisterialProjectCommittee.aspx); no changed CAPS yet, so watch it for reviewed curricula. DBE/UNESCO accessible Life Orientation lesson plans piloted Aug 2026 (https://www.education.gov.za/ArchivedDocuments/ArchivedArticles/CurriculumAccessibilityTransformation.aspx): support material, not a CAPS change. Revised History CAPS still not gazetted.
  - Checked 25 Dec 2026: no new CAPS, ATP, circular or exam change found. DBE media releases (https://www.education.gov.za/Newsroom/MediaReleases/tabid/347/currentpage/41/Default.aspx): latest curriculum items are the Foundation Phase national LTSM catalogue (19 and 26 Sept 2026) and the draft History curriculum (April 2026); revised History CAPS still not gazetted. The DBE national circulars page and eccurriculum.co.za could not be read this run; check them next run.
  - Checked 22 Dec 2026: no new CAPS, ATP, circular or exam change found. DBE briefing to the Portfolio Committee on sector performance (8 Dec 2026, https://www.education.gov.za/ArchivedDocuments/ArchivedArticles/SectorDeliveryandAccountability.aspx): focus on readiness for 2027; Three Stream Model vocational-pathway curriculum work with DHET continues; a numeracy strategy is being started. Revised History CAPS still not gazetted.
  - Checked 15 Dec 2026: no new CAPS, ATP, circular or exam change found. DBE school-readiness briefing to the Portfolio Committee (Nov 2026, https://www.education.gov.za/ArchivedDocuments/ArchivedArticles/2027SchoolReadiness.aspx): schools reopen 13 January 2027; Foundation Phase textbook delivery expected January to February 2027. Revised History CAPS still not gazetted.
- Cambridge: https://www.cambridgeinternational.org (Primary and Lower Secondary "What's new").
  - Digital Literacy curricula updated February 2026 (AI and media literacy).
  - From 2026: fixed Checkpoint test dates, no retakes or carry-forward, a new March series for Primary and Lower Secondary (checked 8 Dec 2026, https://www.cambridgeinternational.org/checkpoint-changes-2026). No new Primary or Lower Secondary curriculum change found.
  - Checked 15 Dec 2026 (https://www.cambridgeinternational.org/programmes-and-qualifications/primary-lower-secondary-changes/): no new Primary or Lower Secondary curriculum or test change.
  - Checked 1 Jan 2027 (https://www.cambridgeinternational.org/programmes-and-qualifications/primary-lower-secondary-changes/): no new Primary, Lower Secondary or Checkpoint curriculum change.
  - Checked 29 Dec 2026 (https://www.cambridgeinternational.org/exam-administration/cambridge-exams-officers-guide/changes-for-2027-cambridge-handbook and the primary-lower-secondary-changes page): exam-admin changes only (entries service, fees, safeguarding); no Primary, Lower Secondary or Checkpoint curriculum change.
  - Checked 25 Dec 2026 (https://www.cambridgeinternational.org/exam-administration/cambridge-exams-officers-guide/changes-for-2026-cambridge-handbook): only exam-admin notes (Checkpoint tests must run on the timetabled day); no curriculum change.
  - Checked 22 Dec 2026 (same page and https://www.cambridgeinternational.org/news/whats-new/cambridge-lower-secondary/): no new curriculum or test change; notices only of a Digital Mocks Service from January 2027 and Lower Secondary Digital Literacy exploration resources.
  - Checkpoint March and May series; Primary Checkpoint Maths 2 x 45 min, Science 2 x 35 min, English 2 x 1 hour; Lower Secondary Maths 2 x 1 hour (March 2027 timetable).

## Current focus (user, 3 Dec)

**CAPS and Cambridge only, for every grade, before any other curriculum.** Start with CAPS Grade 4 and its age equivalent, Cambridge Primary Stage 5 (grade index 3; children aged 9 turning 10), then work through the other grades of both. Follow each curriculum's own year plan; do not copy CAPS lessons into Cambridge. Apply the backlog items to each grade: the assessment overhaul (benchmark standard), detailed lessons in every subject (the hold on detailed Grade 4 lessons is lifted), the physical-art Art Studio, the trial-account ideas and voice-overs. The other curricula (US, UK, IB, Australia, New Zealand, Canada, India, Singapore) wait until CAPS and Cambridge are complete for all grades.

## Backlog (top first)

1. **Assessment overhaul to real CAPS standard (user, 3 Dec).** Benchmark: the user's Grade 3 assessment tasks (Maths, English HL, Afrikaans FAL, Life Skills, a Life Skills study guide). Do not copy them; match the standard. Start with Grade 3, then roll out grade by grade.
   - **Paper plan per subject and grade** following CAPS weighting and time. Grade 3 Maths: 100 marks, 2 hours: Numbers, Operations & Relationships 58, Patterns, Functions & Algebra 10, Space & Shape 13, Measurement 14, Data Handling 5.
   - **Structured questions in parts** with marks per part, one story theme running through the paper ("stops" or "missions"), "show your working" boxes, number sentence → working → answer for word problems, drawn items (clocks, grids/maps, pictographs, shapes, fraction drawings, money tables). Auto-mark typed answers; drawn or worked answers get a grown-up tick against the memo.
   - **Language papers (HL and FAL):** prepared speaking and unprepared reading aloud (parent rubric, raw 20 converted to 10, optional audio recording), listening test (Miss Emma reads the text twice; the learner may not see it), comprehension of an original story (literal, ordering, inference, title questions), phonics and word study, language and sentence work, creative writing with a planner and a rubric.
   - **Life Skills:** written sections (personal and social well-being, beginning knowledge topics) plus a PE practical and a visual arts practical marked by the parent with rubrics (links to the physical-art Art Studio).
   - **Printable cover sheet** with marks per section, total and percentage, and a one-page illustrated **study guide** per section.
2. **Art Studio is physical art (user, 1 Dec):** "Show them how to make art. Painting or clay or physical media." Every art lesson teaches the child to make a real piece with real materials; the screen only shows how.
   - Lesson ends with "Show your grown-up" in place of the screen quiz: the parent ticks 3 or 4 simple checks about the actual artwork (from Grade 4, plus a short "talk about your work" question). Marks come from the artwork.
   - Add art forms across the years: drawing and shading, clay and modelling, collage, printmaking (potato/leaf prints, then lino-style), weaving and beadwork, recycled sculpture, mixed media. Cheap household materials, a "you need" list and a printable weekly materials checklist.
   - Optional photo of each finished piece, saved on the device, in a gallery in the Parents area and in the report (portfolio for older children).
   - Convert the 24 existing paint-alongs (v68, v69) to this flow.
3. **Ideas from the Think Digital Academy trial account (user, 3 Dec).** Build our own versions; copy none of their content.
   - Per term, per subject: a "what's in the test" sheet (topics and marks for the term paper) and printable study notes built from that term's lessons.
   - Detailed weekly report: every activity with time spent and scores, a date-range filter, charts, and download or share (PDF or WhatsApp share sheet; email needs a server).
   - Drawing pad over lessons and questions so children can show working on the iPad.
   - Voice speed control (slower or faster) and a slide list or progress strip in lessons.
   - Reading library: storybooks by theme and grade (public-domain fairy and folk tales plus our own African stories), read aloud.
   - Wellbeing strand in Life Skills (feelings, confidence, growth mindset), like their "Personal Power" subject.
   - School-term calendar in the planner with term dates.
   - isiZulu Second Language and Cambridge Humanities (already in the backlog below).
4. **Human voice-overs (user offered, 3 Dec):** the family can record real voices where they help most: phonics and Foundation Phase reading, Afrikaans (and later isiZulu) pronunciation with a South African accent, listening-test texts, and model answers for orals. Build a script pack per lesson plus a simple in-browser recorder page; recordings go in `learn/voice/human/` and are played in preference to Kokoro and Mimic 3 lines. Ask the user which subjects to start with.
5. **Games for older children (user, 3 Dec):** expand the games section to ages 13 to 18 (CAPS Senior Phase and FET, Cambridge Lower Secondary to A Level), tied to the syllabus and in the grown-up FET look. Ideas, to be confirmed with the user:
   - Equation Escape (algebra: solve to unlock doors; balance model to full algebra)
   - Graph Match (match equations to graphs; sliders for gradient and intercept; parabolas and hyperbolas later)
   - Element Lab (build atoms and molecules; periodic table race)
   - Projectile Range (physics: launch angle and speed)
   - Market Day (economics: set prices and watch supply and demand move)
   - Start-up Tycoon (EMS, Accounting and Business Studies: run a small business, keep the books, read an income statement)
   - Timeline Duel (history: order events from the CAPS and Cambridge topics)
   - Map Quest (geography: latitude and longitude, map scale, contours)
   - Code Breakers+ (Python-style logic puzzles and harder ciphers, continuing Robot Lab Breakout)
   - Speed Typing for teens and a mental-maths ladder
   - **Games hub age picker (user, 3 Dec):** the games page (and the home page Games panel) asks for an age group first (for example 5 to 7, 8 to 10, 11 to 13, 14 to 18), remembers the choice on the device, and shows only games whose age range fits. Each game card carries its age range; a "show all games" link stays for grown-ups.
6. Art Studio: a third paint-along per year (still life, animals, city at night), and watercolour/acrylic technique lessons. (Second paint-along per year done in v69.)
7. Creative Arts Grade 8 (index 7): 7 lessons across visual arts, music, drama and dance.
8. Creative Arts Grade 9 (index 8): 7 lessons.
9. Economics Grade 11 (index 10): 8 lessons.
   - **CAPS grade check of FET lessons (v193 started with Physical Sciences):** Physical Sciences Grade 11 still lacks 2-D and 3-D wavefronts (diffraction) and the lithosphere (mining); Grade 10 lacks quantitative aspects of chemical change; Grade 12 Physical Sciences needs TCH and a CAPS check (g11_ps_acids mixes Grade 11 acid-base with Grade 12 rates). Do the same grade check for Life Sciences, Geography, History, Accounting and Business Studies Grades 10 to 12.
10. Economics Grade 12 (index 11): 8 lessons, NSC-style written answers.
11. Check Mathematics Grades 4, 5, 8, 9 lessons against the 2026 ATPs; add or reorder lessons. Grade 5 (v112) now has 8 detailed lessons. Still to do for Grade 5: 2-D shapes and angles, 3-D objects, symmetry, transformations and tessellations, viewing objects, volume, the data cycle (bar graphs and pie charts), time, and Grade 5 pictures for the older one-page lessons. **For the user to decide:** CAPS Grade 5 still shows older lessons on decimals (m4_decadd, g4_fracdec) and prime numbers (g4_prime). In CAPS, decimal fractions start in Grade 6, and the 2026 Grade 4 ATP has neither topic. Move them to Grade 6 for CAPS only, or keep them as extension work? (Cambridge Stage 6 uses its own plan and is not affected.)
12. Check Natural Sciences / NS & Tech Grades 4 to 9 against the 2026 ATPs.
13. Mathematical Literacy Grades 10 to 12 (after confirming Circular S13).
14. Cambridge Digital Literacy Stages 1 to 9 (2026 update: AI, media literacy, online safety).
15. Computer Applications Technology Grades 10 to 12 (updated CAPS, Circular S9 of 2025).
16. Tourism Grades 10 to 12 (CAPS Tourism FET; new subject `tour`, v602b). Grade 10 Terms 1 and 2 done (v602b, v718: 16 lessons; Term 2 follows the CAPS Grade 10 plan: map terminology, types of maps, SA and world maps, distance tables, domestic tourism and statistics). Grade 10 Term 3 weeks 1-8 done (v732: 9 lessons: climate, capitals and gateways; attractions of EC/FS/GP, KZN/LP, MP/NC/NW and WC; fauna, flora, SANParks and transfrontier parks; private game reserves and botanical gardens; sustainable tourism; responsible tourism). Next: Term 3 weeks 9-10 global warming and tourism (carbon footprint) and marketing (five Ps, market research); Term 4 culture and heritage, heritage sites in SA, communication technology, verbal and written communication, service excellence. Then Grades 11 and 12, then practice papers.
17. Consumer Studies Grades 10 to 12.
18. Agricultural Sciences Grades 10 to 12.
19. Visual Arts and Dramatic Arts Grades 10 to 12.
20. isiZulu First Additional Language Grades 1 to 6.
21. Written answers (WA) for any lesson in Grade 4+ that has none.
22. Cambridge Wellbeing and Humanities frameworks.
23. Cambridge families see some shared lessons with South African content (rand finance examples, South African history in the optional History & Geography). Decide per lesson whether to add a Cambridge version; CAPS-only lessons go in `CAPS_ONLY_IDS`.

## Log

- 2026-12-08 (v104): five more hands-on Art Studio lessons for Grade 4 / Stage 5: weaving, papier-mâché, wet-on-wet watercolour sunset, recycled sculpture, wax resist (Art Studio now 11 lessons for this age).

- 2026-12-08 (v103): pictures for 16 new Grade 4 / Stage 5 maths lessons (place value charts, written methods, fraction bars, grids, compass, rulers, jugs, area grids, tallies, bar graphs, clocks, angles, Venn and Carroll diagrams). The grid lesson's compass rhyme now matches the picture (Naughty Elephants Squirt Water).

- 2026-12-08 (v102): 44 written-answer questions for the new Grade 4 / Stage 5 lessons (English, NS&Tech, Life Skills, Social Sciences, Afrikaans, Cambridge Maths). Every model answer scores full marks and junk answers score 0.

- 2026-12-08 (v100–v101): Grade 4 focus, part 2. Afrikaans FAL +10 lessons (lidwoorde en meervoude, verkleinwoorde, vraagwoorde, voorsetsels, byvoeglike naamwoorde en kleure, trappe van vergelyking, voornaamwoorde, getalle en tyd, voegwoorde, my liggaam). Cambridge Stage 5 Maths +4 lessons (numbers to a million, angles, Carroll and Venn diagrams, money with written methods) plus the neutral area and data-collection lessons, placed in teaching order in CUR_PLAN.cam.maths[3] (now 28 lessons).

- 2026-12-08 (v99): Grade 4 focus, part 1. Life Skills +10 lessons (strengths and growth mindset, respecting my body and safe/unsafe secrets, hygiene and germs, home safety, rights and responsibilities, cultures and religions, caring for the environment, music: beat/rhythm/dynamics, drama: characters and role-play, PE: fitness, fair play and team games). Social Sciences +6 (communication through time, map symbols/keys/grid references, timelines and sources, Nelson Mandela, rural and urban settlements, water in our community; the last two SA-specific ones are CAPS-only).

- 2026-12-08 (v98): Cambridge Primary Stage 4 papers: Maths 1 (40 min, 35) and 2 (25 min, 20), English 1 non-fiction and 2 fiction (1 hour, 40), Science 1 and 2 (30 min, 25), with study guides. Grades 3–6 and Cambridge Stages 4–7 now have complete paper sets.

- 2026-12-08 (v97): Grade 3 CAPS end-of-Foundation-Phase papers in the benchmark mission format: Mathematics (100, A day at the Seaside Zoo), English HL (120: prepared speaking 20, unprepared reading 20, comprehension 25, phonics 20, language 15, creative writing 20), Afrikaans FAL (100: hardoplees 20, luister 10, begrip 20, taal 20, klanke 10, skryf 20) and Life Skills (80, four club missions with practicals), with study guides. Fixed list marking: answers separated by spaces, commas or semicolons now mark correctly, 3-digit number lists no longer merge as thousands, and word lists are compared word by word (previously any text passed).

- 2026-12-08 (v96): "Parents corner" button at the bottom of every child's home screen opens the Parents area (PIN protected), as the user asked to keep access from inside the child's profile.

- 2026-12-08 (v95): Cambridge Stage 7 Science papers 1 and 2 (45 min, 50 marks); Grade 6 CAPS Afrikaans FAL (100), Life Skills (100), NS&Tech (50) and Social Sciences (80) year-end examinations, with study guides. Grades 4–6 and Cambridge Stages 5–7 now have complete paper sets.

- 2026-12-08 (v94): Missions for every term of Grade 4 / Stage 5 (Term 1 Open the Curiosity Museum, Term 2 Garden Detectives, Term 3 Build a Tiny Town, Term 4 Mission to the Moon) plus Grade 3 The Cove Bake Sale, Grade 5 Build a Weather Station and Grade 6 The Eco Inventors' Fair. Missions list with badge shelf; the home card shows this term's mission (from the term calendar). Lesson links can be keyword refs ('subj,subj:word|word') so missions find matching lessons in any curriculum.

- 2026-12-08 (v93): Project missions (idea from a project-based homeschool course): MISSIONS data (story hook, three weekly Operations with a Mon–Fri plan linked to real lessons, toolbox, build steps, Mission File task, photo of the build, grown-up check), printable Top Secret Mission File, badge, p.missions state, home card. Pilot for Grade 4 / Stage 5: "Build a Tiny Town" (map it out, build it strong, bring it to life). Lessons that don't exist in a curriculum are simply not shown.

- 2026-12-07 (v92): Hemisphere from location: hemi() uses S.hemi if set, otherwise the device time zone (HEMI_S list), otherwise the curriculum. Content can carry ⟦southern text¦northern text⟧ tokens, resolved in esc(). Grown-up settings: Seasons and weather (Automatic / Southern / Northern). Cambridge Stage 5 seasons lesson now uses hemispheres (and tells the child which one they live in); Cambridge time-zones lesson no longer mentions South Africa (uses Nairobi).
- 2026-12-07 (v90–v91): Grade 6 CAPS Maths and English HL year-end examinations (100 each); Cambridge Stage 7 Maths papers 1 and 2 (1 hour, 50 marks) and English papers 1 and 2 (1 hour 10 minutes, 50 marks), with study guides.

- 2026-12-04 (v88–v89): Cambridge Stage 6 Science papers 1 and 2 (35 min, 40 marks, Checkpoint style). Grade 5 CAPS Afrikaans FAL (100), Life Skills (100), NS&Tech (50) and Social Sciences (80) year-end papers, all with study guides. Grade 5 / Stage 6 now has all 12 papers. Fixed the history subject for NS&Tech papers (nst → ns).

- 2026-12-04 (v86–v87): Grade 5 CAPS Maths (100) and English HL (100) year-end papers; Cambridge Stage 6 (Primary Checkpoint year) Maths papers 1 and 2 (45 min, 40 marks) and English papers 1 and 2 (1 hour, 50 marks), with study guides.

- 2026-12-04 (v85): Cambridge Stage 5 Science: light (shadows and reflection) and the particle model, both assessed in the Stage 5 papers.

- 2026-12-04 (v84): Grade 4 NS&Tech: 6 new lessons to complete the CAPS ATP: plant parts, animal shelters, solids/liquids/gases, food chains, the Moon, rocket systems.

- 2026-12-04 (v83): Grade 4 English HL (also shown to Cambridge Stage 5): 12 new lessons: pronouns, tenses, adverbs, conjunctions, sentence types and punctuation, comparing adjectives, synonyms/antonyms/prefixes/suffixes, similes/metaphors/idioms, poetry, friendly letters, paragraphs, dictionary skills.
- 2026-12-04 (v82): Grade 4 Maths filled to the CAPS ATP: 12 new lessons (4-digit addition and subtraction, odd/even, multiples and factors, comparing and adding fractions, 2-D shapes, position on a grid, transformations, length, capacity, area, temperature, collecting data, calendars and elapsed time). 20 CAPS lessons that mention South Africa or rand were added to CAPS_ONLY_IDS so Cambridge families no longer see them.

- 2026-12-04 (games): Games hub age picker (5 to 7, 8 to 10, 11 to 13, 14 to 18, all; reads "ages X to Y" from each card, remembers the choice, hides empty sections). New games for older learners: Equation Escape (games/algebra, 8 levels, ages 12 to 16), Money Masters (games/money, 7 levels, ages 13 to 18), Word Power (games/words, 6 levels, ages 12 to 18). Darker, more grown-up styling; 8/10 unlocks the next level; every wrong answer shows working or a rule.

- 2026-12-04 (v81): Trial-account ideas, part 2. Scribble pad: floating ✏️ on lessons, quizzes and papers opens a lined drawing sheet (pens, eraser, clear; kept while on the same lesson). Calm Corner wellbeing strand on the home screen (feelings check-in with advice, breathing circle, movement breaks, kind thoughts; nothing stored). Reading Library on the home screen (LIB: 7 original stories in 3 levels, 1 Afrikaans for CAPS; read to me, 3 shuffled questions, stars, reading shelf p.read, counts towards minutes).

- 2026-12-04 (v80): Trial-account ideas, part 1. Voice speed (Slower / Normal / Faster, S.vrate) in grown-up settings, applied to device voices and recorded voices. Weekly summary in the progress report (minutes vs last week, lessons by subject, papers written, subjects not touched). Term calendar (termCal; official 2027 public-school dates for CAPS, a three-term default for Cambridge, editable in S.terms; current week, weeks left, lessons-per-week pace, exam weeks), linked from Practice papers. Finished full papers now count towards minutes, the day log and history.

- 2026-12-04 (v79): Hands-on Art Studio. Every paint-along and make-along ends with "Show your grown-up": a checklist, a reflection prompt and a photo of the real artwork saved to a private on-device art gallery (artGallery screen, linked from the drawing pad). New MAKE(id, g, title, icon, needs, steps[h,t,check,emoji], bank, alt, mistake, checks) helper; Grade 4 / Stage 5 gets clay (pinch-pot creature), collage (torn-paper landscape), printmaking (string and foam stamps) and observational drawing (shading). Insert MAKE lessons before the Grade 6 LC block (MORE is read at load). Removed a South Africa mention from the shared arts 'real life' note.

- 2026-12-04 (v77–v78): Grade 4 Natural Sciences and Technology (50 marks, incl. rocket design task) and Social Sciences (History 40 + Geography 40) year-end papers. Every paper now has a printable "What's in the test" study guide (EXGUIDE: marks per area, question types, topics to revise as tick boxes, test-day tips). Grade 4 / Stage 5 now has 12 full papers.

- 2026-12-04 (v74–v76): Grade 4 Afrikaans FAL year-end paper (listening read in Afrikaans, reading aloud and talk rubrics, comprehension, language, writing; 100 marks). Grade 4 Life Skills year-end (PSW written 30 + visual art, performing art and PE practicals with rubrics; 100 marks). Cambridge Stage 5 Science Papers 1 and 2 (35 minutes, 30 marks each, incl. Thinking and Working Scientifically). Engine: listening texts can set a language; marking ignores accents (ê, ë).

- 2026-12-04 (v73): Cambridge Primary Stage 5 English Paper 1 (Non-fiction: sea turtles report + persuasive leaflet) and Paper 2 (Fiction: original story "The Cloud Kite" + story writing), 50 marks and 1 hour each like the Progression Tests (reading 25, writing 25 marked with a four-part rubric).

- 2026-12-04 (v72): CAPS Grade 4 English Home Language year-end paper (100 marks): listening test read twice by Miss Emma (10), reading aloud and prepared talk with grown-up rubrics (20), comprehension of an original story (25), language (20), story and friendly letter with rubrics (25). Engine: section passages, listening sections, rubric and essay kinds, rubric marking per criterion, passages and rubrics in the printed paper and memo.

- 2026-12-04 (v71): Cambridge Primary Stage 5 Mathematics Paper 1 (no calculator) and Paper 2 (calculator), 40 marks and 45 minutes each like the Cambridge Progression Tests; strands Number 24, Geometry and Measure 10, Statistics and Probability 6 per paper. Engine: multiple-choice buttons, negative numbers, coordinates, calculator note.

- 2026-12-04 (v70): Full exam papers engine (`EXAM['cur:gradeIndex:subject']`: sections by content area, kinds num/txt/list/mc/multi/tick, working marks, grown-up marking with the memo, results by content area with CAPS level, printable paper and memo). First paper: CAPS Grade 4 Mathematics year-end, 100 marks, 120 minutes, CAPS weighting 50/10/15/15/10, harbour story in 7 stops. Shown on the Practice papers screen.

- 2026-12-01 (v69): Second Art Studio paint-along for every year (starry night, snowy day, seaside, autumn trees, Karoo, misty morning, rainy street, sunset waves, Drakensberg in winter, moonlight values, expressive colour, abstraction), with quizzes and written answers. Paused here at the user's request.

- 2026-12-01 (v68): Art Studio in every year: 12 paint-along landscapes (Grade 1 sponge trees to Grade 12 portfolio), each step shown on a painted canvas, with quizzes and written answers. The subject chooser now lists subjects a child could take at each level that are not in the app yet (CAPS NSC electives, Cambridge options). Scheduled task "Grow the learning app syllabus" runs Tuesdays and Fridays at 21:43 SA time.

- 2026-12-01 (v67): Added Creative Arts Grade 7 (7 lessons) and Economics Grade 10 (8 lessons) with quizzes, written answers and teaching notes. Practice papers now work towards the next real exam in each year (Grade 3/6 year-end, GEC, NSC; Cambridge Checkpoint, IGCSE, AS/A Level). Senior Phase and FET papers rebalanced towards working and explaining, with a suggested time. Added `tools/test_app.py` and hid the CAPS subject-choice lesson from Cambridge families.
- v105 (2026-12-08): Typing added as an optional subject from age 9-10 (CAPS Grade 4 / Cambridge Stage 5 up): 10 lessons per year based on Fish Keys, a typing practice screen with a finger-coloured keyboard, wpm, accuracy, stars and Fish Keys links.
- v106 (2026-12-08): worksheet, practice-paper and exam memos print separately from the questions and are only available in the Parents area (new 'Memos and answers' page, sheet codes so a memo matches a printed sheet). Restored the v94 missions and v96 Parents corner button, which the v97 build had dropped.
- v107 (2026-12-08): Typing practice: when a level is passed (2+ stars: 90% accuracy and 70% of the speed goal), the results offer 'Next level' (opens the next typing lesson) instead of only 'Try again'.
- v108 (2026-12-08): pictures for the 10 Typing lessons (finger-coloured keyboards, hands on the home row, sitting position) and for 42 Grade 4 / Stage 5 Life Skills, Social Sciences, Natural Sciences, Cambridge Science and Afrikaans lessons. Grid-reference pictures now use lettered squares (ilGridRef). Moon phases picture follows the child's hemisphere and no longer names a country.
- v109 (2026-12-08): pictures for the remaining Grade 4 / Stage 5 maths lessons (35) and English lessons (28): number lines, arrays, area models, fraction bars, clocks, scales, place value, sentence diagrams, word sorts, letter and paragraph layouts, news report layout, dictionary page.
- v110 (2026-12-08): Reading Library: 26 longer books read part by part with saved place (public-domain classics from Project Gutenberg via the GITenberg GitHub mirror: Wilde, Kipling, Margery Williams, Beatrix Potter, Grimm, Andersen, Jacobs, Grahame; 3 retold southern African folk tales; an original mystery; an Afrikaans chapter story), 3-6 questions each, links to African Storybook, StoryWeaver and Project Gutenberg.
- v111 (2026-12-08): Cambridge families can turn the usual core subjects on or off per stage in the subject chooser (p.coreOff), with a warning when English or Maths is off and at least one subject kept. CAPS core subjects stay fixed.
- v112 (2026-12-08): CAPS Grade 5 Mathematics, 8 detailed lessons with pictures and written answers: six-digit numbers and rounding, adding and subtracting 5-digit numbers, number sentences and properties, mixed numbers and fractions of whole numbers, number patterns and flow diagrams, mass, perimeter, probability. Regulation check: no new CAPS, ATP or Cambridge curriculum changes. History CAPS not finalised yet; draft notice on external music exams (GN 7598) noted.
- v113 (2026-12-08): external reading links removed from the Reading Library (user request). 17 single-page Grade 4 / Stage 5 Natural Sciences and Social Sciences lessons now have 3 teaching pages each, with check questions, worked examples and new pictures (TCH helper). g3_leaders (SA public holidays) is now CAPS-only.
- v114 (2026-12-08): 9 single-page English lessons and 5 Life Skills lessons at grade index 3 now have 3 teaching pages each with check questions, worked examples and new pictures.
- v115 (2026-12-08): 8 single-page Afrikaans and 8 Spanish lessons at grade index 3 now have 3 teaching pages each with check questions, worked examples and pictures. Spanish questions no longer mention South Africa or Durban (Cambridge rule).
- v116 (2026-12-08): 4 new Afrikaans stories in the Reading Library for CAPS FAL (Wolfie se groot avontuur, Ouma se groentetuin, Reis na die maan, Die span van Graad 4), 4 parts each with Afrikaans questions.
- v117 (2026-12-08): 4 new Cambridge Global Perspectives lessons for Stage 5 (sharing water fairly, protecting wildlife, checking sources, teamwork and presenting) with pictures; Stage 5 GP now has 12 lessons.
- v118 (2026-12-08): 24 written-answer questions for the Grade 4 / Stage 5 NS, SS, English and Life Skills lessons that got teaching pages in v113-v115 (each model answer scores full marks; unrelated answers score 0).
- v119 (2026-12-08): printed story worksheets now include the story before the questions (and no on-screen 'Read the story again' button, which crashed on paper); teaching pages with worked examples and pictures for the 10 Grade 4 / Stage 5 Coding lessons.
- v120 (2026-12-08): word-card pictures (emoji + word = meaning) for all 468 French, Mandarin and Portuguese lessons that had no picture.
- v121 (2026-12-08): 25 written-answer questions for Cambridge Stage 5 Science and Global Perspectives (model answers score full marks; unrelated answers score 0).
- v122 (2026-12-08): 9 more Reading Library books from Project Gutenberg (public domain): Ten of Aesop's Fables, How the Rhinoceros Got His Skin, The Frog-Prince, The Golden Goose, Snow-White and Rose-Red, The Real Princess, The Leap-Frog, The White Seal and Toomai of the Elephants (about 23 000 words), each with comprehension questions.
- v123 (2026-12-08): 24 'explain your thinking' written questions for Grade 4 / Stage 5 maths (method plus answer marks); they also appear on the printed worksheets.
- v124 (2026-12-08): 4 longer Grade 4 / Stage 5 reading-comprehension stories (about 200 words, 6 questions each covering facts, vocabulary, sequence and inference): The Night the Lights Went Out, Mira and the Garden Robot, The Missing Tortoise, The Great Kite Contest.
- v125 (2026-12-08): 20 written answers for Grade 4 Afrikaans FAL (14) and Coding (6). Marking: a short list answer (fewer words than marks, e.g. three plurals) is no longer capped at 1 mark.
- v126 (2026-12-08): 16 written answers for Grade 4 / Stage 5 English (grammar, figurative language, poetry, letters, paragraphs, dictionary skills, persuasive writing, clauses, formal language, news reports); tighter key points on 4 older Grade 4 written answers so unrelated answers score 0.
- v127 (2026-12-08): user requests. Art Studio is hands-on: no check questions, quizzes, mixed practice or theory worksheets in Art Studio lessons; paint-alongs show each step being painted (brush wipe animation, 'Watch this step again', 'Your turn' prompt); a Finish step ('I finished my artwork') records 3 stars and the time. Every lesson now offers 'Skip to the questions' on the Goal, teaching, 'I do' and 'We do' pages. Also 21 written answers for Grade 4 NS&Tech, Social Sciences and Life Skills.
- v128 (2026-12-08): the 9 Grade 4 / Stage 5 hands-on art lessons (clay, collage, printmaking, drawing, weaving, papier-mâché, watercolour, recycled sculpture, wax resist) show each step as three small actions that appear one after another, with a 'Your turn' prompt, instead of a single emoji.
- v129 (2026-12-08): 3 more Grade 4 / Stage 5 paint-alongs, each step animated: moonlight on the lake, sunset at the seaside, a wildflower meadow (Art Studio now has 5 paint-alongs and 9 make-alongs at this age).
- v130 (2026-12-08): Art Studio lessons (all grades) no longer offer written colour-theory questions.
- v131 (2026-12-08): 2 draw-alongs for Grade 4 / Stage 5 (a cat and an owl built from simple shapes), each step animated.
- v132 (2026-12-08): 6 more Grade 4 Afrikaans FAL written answers (every Grade 4 Afrikaans lesson now has one).
- v133 (2026-12-08): 2 more Cambridge Stage 5 Science lessons with pictures and written answers: gravity, mass and weight (newtons, force meters, Earth vs Moon); day, night and the Sun's apparent path (rotation, east to west, shadows through the day).
- v134 (2026-12-08): 10 written answers for Grade 4 / Stage 5 Spanish (every lesson at this age now has one).
- v135 (2026-12-08): Grade 4 Life Skills music, drama and PE lessons end with a hands-on 'Try it now' page (body percussion, freeze-frame story, 10-minute fitness game) shown as action steps.
- v136 (2026-12-09): user decision 'Keep in line with the curriculum'. CAPS maths: decimals (tenths; fractions as decimals) and prime numbers moved from Grade 5 to Grade 6; integers (negative numbers) and the area of triangles moved from Grade 6 to Grade 7 (CUR_PLAN.caps.maths drop/add). Cambridge Stage 5-7 plans unchanged.
- v137 (2026-12-09): Cambridge Primary Stage 5 checked against the 0096/0097 Stage 5 learning objectives. New maths lessons (Cambridge only, in CUR_PLAN.cam.maths[3]): linear sequences and two unknowns (5Nc.02-03), divisibility by 4 and 8 (5Ni.07), decimals to hundredths and x/÷ 10, 100, 1000 (5Np), short times and decimal time (5Gt.01, .04), perimeter and area of compound shapes (5Gg.02-03), 3-D shapes and cube nets (5Gg.04-05), reflex angles and angles on a line (5Gg.07-08), coordinates in the first quadrant (5Gp.01-02), median and choosing graphs (5Ss), chance experiments (5Sp.03). New science: air, water and pollution (5ESp), properties of water (5Cp.02), predators, prey and plant adaptations (5Be.02-03, 5Bs.01). Every Stage 5 maths lesson now has a written question (16 added). User: South Africa may be mentioned in Cambridge content; content must follow the curriculum.
- v138 (2026-12-09): Cambridge Primary Stage 5 English checked against the 0058 Stage 5 learning objectives. New Cambridge-only lessons (eng, grade index 3): modal verbs (5Rg.05, 5Wg.05), abstract nouns and quantifiers much/many/fewer/less (5Rg.03), possessive pronouns and Standard English (5Rg.04, 5Rg.06, 5Wg.06), skimming/scanning, linking information and fact vs opinion (5Ri.12-14), playscripts, stage directions and stage vs film (5Ri.08, 5Wc.05), point of view and retelling from another character (5Ri.17, 5Wc.03-04), suffix spelling rules, unstressed endings and homonyms (5Ww.01-06), note-making and mind maps (5Wp.02), genres, personification and metaphor (5Ri.03, 5Rv.06). Each has 3 pictures and a written answer. Still open for Stage 5: written questions for French, Mandarin, Portuguese and Typing.
- v139 (2026-12-11): written answers for all 36 Grade 4 / Stage 5 French, Portuguese and Mandarin lessons (questions in English, answers in the language). Marking for these three ignores accents and pinyin tone marks and accepts Chinese characters (markWritten wrapper; WQ items flagged loose). Every Grade 4 / Stage 5 lesson in every language subject now has a written question; Typing is a skill subject and is assessed by its typing drill instead.
- v140 (2026-12-11): Cambridge Global Perspectives 0838 Stage 5 checked against the Stages 5-6 objectives. 7 new GP lessons (grade index 3): perspectives in one source (Analysis), surveys/interviews/predictions and recording findings (Research), patterns in data and careful conclusions (Analysis), local issue causes/effects, justified action and fair task plan (Analysis/Collaboration), topics The right to learn, Reduce reuse recycle, Water food and farming.
- v141 (2026-12-11): Cambridge Primary Mathematics 0096 Stage 6 checked against the Stage 6 objectives. 10 new Cambridge-only lessons in CUR_PLAN.cam.maths[4]: cam6_integers (6Nc.01, 6Ni.01), cam6_muldiv (6Ni.04-05), cam6_thou (6Np.01-04), cam6_fdp (6Nf.01-04, 6Nf.07-08), cam6_decdiv (6Nf.09-11), cam6_proportion (6Nf.12-13), cam6_algebra (6Nc.02-04), cam6_nets3d (6Gg.04-07), cam6_transform (6Gp.03-05), cam6_data (6Ss.01-02, 6Ss.04); cam5_dectime reused for 6Gt.01. Written answers for all 22 Stage 6 maths lessons that lacked them. Stage 6 maths 18 -> 29 lessons.
- v142 (2026-12-11): Cambridge Primary Science 0097 Stage 6 checked. New SC lessons v142_c6s_dissolve (6Cc.02), v142_c6s_forces (6Pf.03-04), v142_c6s_context (6SIC.01-05). Written answers for every Stage 6 science, English (not the 3 story lessons) and GP lesson. Open: 6Bs.03 (parts of the human reproductive system) left for the user to decide.
- v143 (2026-12-11): Cambridge Primary English 0058 Stage 6 checked. 7 new LS lessons (eng, index 4): cam6_e_spell (6Ww.01-02), cam6_e_origins (6Rv.01-02), cam6_e_effect (6Rv.04, 6Rg.03, 6Ri.11), cam6_e_narrative (6Rs.01/03, 6Ri.17, 6Wc.04, 6Ws.01-03), cam6_e_summary (6Ri.07, 6Ri.09-10), cam6_e_theme (6Ri.15-16, 6Ra.04), cam6_e_spoken (6Rg.07, 6SLm.01-03). CUR_PLAN.cam.eng[4].add: g5_voice, g5_reported. Stage 6 English 15 -> 24 lessons.
- v144 (2026-12-11): written answers for the 10 CAPS Grade 5 Afrikaans FAL lessons (loose accent marking) and the 7 Grade 5 Maths lessons that had none.
- v145 (2026-12-11): written answers for 14 CAPS Grade 4 maths lessons and v99_ls4_drama. TCH teaching pages for the 8 single-page Grade 5 NS lessons (g4_food, g4_matter, g4_skeleton, g4_metals, g4_surface, g4_fuels, g4_circuit, g4_watercycle) and 8 SS lessons (g4_physical, g4_history, g4_mapwork, g4_weather, g4_heritage, v15_g4_ss_mapung, v15_g4_ss_egypt, v15_g4_ss_mine). Mapungubwe moved from CAPS Grade 5 to Grade 6 (CUR_PLAN.caps.ss[4] drop, [5] add).
- v146 (2026-12-11): TCH teaching pages for 20 single-page Grade 5 / Stage 6 lessons: English (g4_conj, g4_prefix, g4_tense, g4_figur, g4_adverb, g4_agree, g4_idioms), Life Skills (g4_rights, g4_online, g4_fairplay, v15_g4_life_hyg, v15_g4_life_cult), Afrikaans (g4_af_plural, g4_af_time, g4_af_pron, g4_af_gevoel, v15_g4_af_voeg, v15_g4_af_dokter, v15_g4_af_omgewing, v15_g4_af_roetine).
- v147 (2026-12-11): L2 level grades changed in the L2 loop: beginner (b) now grade indices 0-3, intermediate (i) 4-11 (was b 0-5, i 6-11), so Grade 5-6 French/Portuguese/Mandarin no longer repeat Grade 4. Written answers for all 36 intermediate topics, for every grade 4-11 (loose marking).
- v148 (2026-12-11): TCH teaching pages for 8 Grade 5 Spanish lessons (es4_*) and all 11 Grade 5 Coding lessons (robot_g4, c4_*); written answers for 10 Spanish (loose) and 6 Coding lessons. Grade index 4 now has teaching pages and written answers in every subject except story lessons, art/music/movement games and Typing.
- v149 (2026-12-11): grade index 5 maths: TCH for m6_integers, m6_powers, s7_m_factors, m6_subst, m6_equation, m6_tri180, m6_volume; written answers for 21 CAPS Grade 6 / Stage 7 maths lessons (p3_g6_*, p3_g7_*, m6_*, s7_m_factors).
- v150 (2026-12-11): TCH teaching pages for 24 single-page grade index 5 lessons: NS (g5_ns_mix, g5_ns_photo, g5_ns_solar, v14_g5_ns_force, s6_ns_eco, s6_ns_water, s6_ns_rocket, s6_ns_nutr), SS (g5_ss_explore, g5_ss_democracy, g5_ss_climate, v14_g5_ss_maps, s6_ss_trade, s6_ss_pop, s6_ss_medicine, s6_ss_africa), Life (g5_life_choices, v14_g5_lo_body, v14_g5_lo_rel, v14_g5_lo_safe, s6_life_rights, s6_life_heritage, s6_life_pe, s6_life_music).
- v151 (2026-12-11): TCH for 11 grade index 5 English lessons (g5_voice, g5_words, s6_eng_dict, s6_eng_story, s6_eng_instr, s7_eng_skim, g6_figures, g6_poetry, s7_eng_myth, g6_clauses, v14_g6_eng_rev) and 6 Stage 7 science lessons (g6_ns_cells, g6_ns_class, s7_ns_separate, g6_ns_acid, g6_ns_heat, s7_ns_sun); written answers for p3_en6_pos, p3_en6_punct, p3_en6_report.
- v152 (2026-12-11): TCH for 8 grade index 5 Afrikaans (g5_af_*, v14_g5_af_*, s6_af_*) and 8 Spanish (es5_*) lessons; written answers for 10 Afrikaans and 10 Spanish lessons (loose marking).
- v153 (2026-12-11): TCH for the 8 grade index 5 Coding lessons (c5_trace, v14_g5_code_alg, v14_g5_code_safe, v14_g5_code_data, s6_code_scratch, s6_code_loops, s6_code_binary, s6_code_if). Grade index 5 now complete for teaching pages and written answers (except stories, arts games, Typing).
- v154 (2026-12-11): TCH for 18 single-page CAPS Grade 7 (index 6) lessons: 8 LO, 8 SS, 2 NS.
- v155 (2026-12-11): TCH for 24 CAPS Grade 7 (index 6) lessons: 8 Tech, 8 EMS, 8 Coding.
- v156 (2026-12-11): CAPS Grade 7 Afrikaans 8 TCH + 10 WA (loose); m6_pctchange TCH, 3 maths WA; s7_eng_letters TCH.
- v157 (2026-12-11): index 6 Spanish 8 TCH + 10 WA (loose). Grade index 6 (CAPS Grade 7) now has teaching pages and written answers in every subject except stories, arts games and Typing.
- v158 (2026-12-11): Cambridge Stage 8 Science: sci maxG 6, ns hidden for cam <= 6; 10 new SC lessons (8B*, 8C*) + plan CUR_PLAN.cam.sci[6] reusing 6 lessons; mix_sci_g6.
- v159 (2026-12-11): Cambridge Stage 8 Science part 2: 7 SC lessons (8Pf, 8Pe, 8ES*), TCH for s8_ns_eco, g7_ns_atoms, s8_ns_light; plan 22 lessons.
- v160 (2026-12-11): Cambridge Stage 8 maths plan CUR_PLAN.cam.maths[6]; 7 new LS Number lessons (8Ni, 8Np, 8Nf); negative-number keyword marking fix.
- v161 (2026-12-11): Cambridge Stage 8 maths Algebra: 5 LS lessons (8Ae, 8As); TCH m7_expand; WA for 4 reused lessons.
- v162 (2026-12-11): Cambridge Stage 8 maths part 3: 9 LS lessons (8Gg, 8Gp, 8Ss, 8Sp); plan 30 lessons, all with TCH and WA.
- v163 (2026-12-11): Cambridge Stage 8 English plan CUR_PLAN.cam.eng[6]: 9 new LS lessons (8Rv, 8Rg, 8Ri, 8Ra, 8Wg, 8Ws, 8Wc, 8Wp) + 9 reused.
- v164 (2026-12-11): CAPS Grade 8 (index 7) maths 7 TCH + 10 WA; English 7 TCH.
- v165 (2026-12-11): TCH for 21 CAPS Grade 8 (index 7) lessons: 8 LO, 8 SS, 5 NS.
- v166 (2026-12-11): TCH for 24 CAPS Grade 8 (index 7) lessons: 8 Tech, 8 EMS, 8 Coding.
- v167 (2026-12-11): CAPS Grade 8 (index 7) Afrikaans 8 TCH + 10 WA, Spanish 8 TCH + 10 WA (loose). Grade index 7 complete for TCH and WA (except stories, arts games, Typing).
- v168 (2026-12-11): Cambridge Stage 9 Science: sci maxG 7, ns hidden for cam <= 7; 10 SC lessons (9B*, 9C*), plan CUR_PLAN.cam.sci[7], mix_sci_g7.
- v169 (2026-12-11): Cambridge Stage 9 Science part 2: 6 SC lessons (9Pf, 9Ps, 9Pe, 9ES*); TCH+WA for 3 reused; plan 21 lessons.
- v170 (2026-12-11): Cambridge Stage 9 maths plan CUR_PLAN.cam.maths[7]; 6 LS Number lessons (9Ni, 9Np, 9Nf).
- v171 (2026-12-11): Cambridge Stage 9 maths Algebra: 7 LS lessons (9Ae, 9As).
- v172 (2026-12-11): Cambridge Stage 9 maths part 3: 9 LS lessons (9Gg, 9Gp, 9Ss, 9Sp); plan 35 lessons.
- v173 (2026-12-11): Cambridge Stage 9 English plan CUR_PLAN.cam.eng[7]: 8 new LS lessons + 10 reused.
- v174 (2026-12-11): CAPS Grade 9 (index 8) maths 8 TCH + 14 WA; English 7 TCH.
- v175 (2026-12-11): CAPS Grade 9 (index 8) LO 8, SS 8, NS 5 TCH.
- v176 (2026-12-11): CAPS Grade 9 (index 8) Tech 8, EMS 8, Coding 8 TCH.
- v177 (2026-12-11): CAPS Grade 9 (index 8) Afrikaans 8 TCH + 10 WA, Spanish 8 TCH + 10 WA. Grade 9 sweep complete.
- v178 (2026-12-15): CAPS Grade 10 (index 9) maths 9 TCH + 15 WA; English 7 TCH.
- v179 (2026-12-15): CAPS Grade 10 (index 9) LO 8 TCH, Coding/IT 8 TCH.
- v180 (2026-12-15): CAPS Grade 10 (index 9) Physical Sciences 8 TCH, Life Sciences 8 TCH.
- v181–v183 (2026-12-15): CAPS Grade 10 (index 9) Geo 8, Hist 8, Acc 8, Bus 8, Afr 8 + 10 WA, Spa 8 + 10 WA TCH; Fre/Man/Por 4 WA each. Grade 10 sweep complete.
- v184–v185 (2026-12-15): CAPS Grade 11 (index 10) maths 8 TCH + 15 WA, English 7 TCH, LO 8 TCH, Coding/IT 8 TCH.
- v186–v187 (2026-12-15): CAPS Grade 11 Physical and Life Sciences, Geography, History, Accounting and Business Studies teaching pages (8 each).
- v188 (2026-12-15): CAPS Grade 11 Afrikaans and Spanish 8 TCH + 10 WA each; French, Mandarin and Portuguese 4 WA each. Grade 11 now complete.
- v189–v190 (2026-12-15): CAPS Grade 12 maths 8 TCH + 14 WA, English 7 TCH, LO 8 TCH, Coding/IT 8 TCH; maths icon fixes.
- v191–v192 (2026-12-15): CAPS Grade 12 Physical and Life Sciences, Geography, History, Accounting and Business Studies teaching pages (8 each).
- v193 (2026-12-15): CAPS Physical Sciences grade fixes: chemical bonding (ionic, covalent, metallic) moved from Grade 11 to Grade 10 with new Grade 10 teaching pages; work, energy and power moved from Grade 11 to Grade 12 (CAPS Grade 12 topic) with a work–energy theorem WA. Two new Grade 11 lessons with pictures and WA: vectors in two dimensions, electric circuits (Ohm's law, series/parallel, power and kWh). Regulation check: no curriculum changes. (A parallel run had already shipped the Grade 11 Physical Sciences TCH as v186, so this run's duplicate TCH was dropped.)
- v193–v194 (2026-12-15): CAPS Grade 12 Afrikaans and Spanish 8 TCH + 10 WA each, French/Mandarin/Portuguese 4 WA each (Grades 4–12 complete); Grade 3 maths 14 TCH and English 7 TCH.
- v195 (2026-12-15): CAPS Grade 3 Afrikaans 8, Spanish 8, Life Skills 6, Coding 9 TCH; Grade 3 complete except stories and arts games.
- v196–v197 (2026-12-15): CAPS Grade 2 maths 14, English 8, Afrikaans 8, Spanish 8, Life Skills 5, Coding 8 TCH; Grade 2 complete except stories and arts games.
- v198–v199 (2026-12-16): CAPS Grade 1 maths 18, English 8, Afrikaans 8, Spanish 8, Life Skills 8, Coding 8 TCH. CAPS Grades 1–12 complete for teaching pages.
- v200 (16 Dec): layout option C: side menu on wide screens, bottom tabs on phones, carry-on card and 3-column subjects on home
- v201 (16 Dec): CAPS Grade 4 lessons pinned to ATP terms (PLAN_TERMS/setTerms); new v201_g4_ratio; cam5_chance used for CAPS Grade 4 probability
- v202 (16 Dec): theme of the week opens a page (THEME_MORE, XVIEWS.theme, p.themes)
- v211 (18 Dec): CAPS terms pinned for Grades 1-3 Life Skills, Grades 5-6 (maths/ns/ss/life), Grades 7-9 (maths/ns/ss); 88 new lessons for missing ATP/CAPS topics; plate tectonics moved to Grade 7
- v212-v215 (18 Dec): CAPS FET term order for Maths, Economics, Physical Sciences and Life Sciences; Economics Grades 11-12 (24 lessons) and Grade 10 gaps (5); FET Maths gaps (8); Physical Sciences Grade 10-11 gaps (8); Life Sciences Grade 11 animal biodiversity; Senior Phase Technology and EMS term order; tighter keys for v208_g7_represent and v209_g9_prob
- v216 (18 Dec): CAPS FET Geography and History term order (setTerms geo/hist 9-11); no lesson changes
- v217 (18 Dec): WA() appends, so v213's tightened keys duplicated the old ones on v208_g7_represent and v209_g9_prob; keep the newest only
- 2026-12-18 v218: engine for per-lesson openings, why-it-works pages and quiz hints/explanations; Cambridge Stage 5 Maths lessons 1-10 fleshed out (10 pages, 100 questions, 36 hints).
- 2026-12-18 v219: Cambridge Stage 5 Maths lessons 11-20 fleshed out (10 pages, 100 questions, 46 hints); decimal points for non-CAPS learners; duration and decimal-multiplying question fixes.
- 2026-12-18 v220: Cambridge Stage 5 Maths lessons 21-38 fleshed out (18 pages, 180 questions, 68 hints); s6_m_geom written question fixed; tally glyph removed; cam5_median and cam5_likely text fixes.
- 2026-12-18 v221-v222: Cambridge Stage 5 English 23 lessons fleshed out (23 pages, 230 questions, 64 hints); duplicate written questions removed app-wide; qbFix/wqFix helpers; apostrophe, speech and pronoun fixes.
- 2026-12-18 v223: Cambridge Stage 5 English remaining 11 lessons fleshed out (11 pages, 110 questions, 34 hints); Stage 5 English complete.
- 2026-12-18 v224-v225: Cambridge Stage 5 Science (18) and GP (19) fleshed out (37 pages, 370 questions, 113 hints); seasons lesson now teaches moons/satellites.
- 2026-12-18 v226: Art Studio Goal pages fixed app-wide (real materials from each lesson's What you need step; Stage 5 art lessons have their own openings, goals and warm-ups; Grade 7 Creative Arts materials match the art form).
- 2026-12-18 v227: Stage 5 / Grade 4 Life Skills (17) and Social Sciences (9) fleshed out (26 pages, 208 questions, 31 hints); primary/secondary sources now taught.
- 2026-12-18 v228: Stage 5 Coding (10 why pages), Spanish (10 why pages, 80 questions, 15 hints) and Typing (openings) fleshed out; every Cambridge Stage 5 subject done.
v229: Cambridge Stage 6 Maths: CX openings, why-it-works pages, 176 bank questions, hints (22 lessons)
v230: Cambridge Stage 6 English: CX openings, why pages, 160 bank questions, hints; personification page, adverb and idiom fixes (20 lessons)
v231: Cambridge Stage 6 Science (15) and GP (8): CX openings, why pages, 184 bank questions, hints
v232: Cambridge Stage 6 Life (11), SS (7), Coding (11), Spanish (10), Typing (10): openings, why pages, 216 bank questions, hints, fixes
v233: Cambridge Stage 7 Maths (21): openings, why pages, 168 bank questions, 43 hints; median/mode/range page
v234: Cambridge Stage 7 English (13) and Science (16): openings, why pages, 232 bank questions, 44 hints; pages for untaught terms
v235: Cambridge Stage 7 Life (11), SS (9), Coding (8), Spanish (10), Typing (10): openings, why pages, 296 bank questions, hints; braai question fixed
v236: Cambridge Stage 8 Maths (27): openings, why pages, 216 bank questions, 49 hints
v237: Cambridge Stage 8 English (17) and Science (22): openings, why pages, 311 bank questions, 40 hints; pages for untaught terms
v238: Cambridge Stage 8 Life (10), SS (8), Creative Arts (5), Coding (8), Spanish (10), Typing (10): openings, why pages, 320 bank questions, hints
v239: Cambridge Stage 9 Maths (35): openings, why pages, 244 bank questions, 41 hints; rand on % generator; decimal commas on circle/cylinder pages
v240: Cambridge Stage 9 English (17) and Science (21): openings, why pages, 263 bank questions, 37 hints
v241 Stage 9 Life/SS/Coding/Spanish/Typing overhaul (CX, CXPAGES, QB, QX)
v242 index 8 (CAPS Gr 9 shared) Maths/Life/SS/Coding/Spanish/Typing overhaul
v243 index 9 (CAPS Gr 10 shared) Maths/English/Life/IT/Spanish/Typing overhaul
v244 index 10 (CAPS Gr 11 shared) Maths/English/Life/IT/Spanish/Typing overhaul
v245 index 11 (CAPS Gr 12 shared) Maths/English/Life/IT/Spanish/Typing overhaul
v246 Stage 5 maths: 22 new lessons (38 → 60)
v247 Stage 5 science: 14 new lessons (18 → 32)
v248 Stage 6 maths: 17 new lessons (29 → 46)
v249 Stage 6 science: 12 new lessons (15 → 27)
v250 Stage 7 maths: 19 new lessons (21 → 40)
v251 Stage 7 science: 11 new lessons (16 → 27)
v252: full test run of all subjects and grades; question fixes, CAPS decimal commas, clearer true/false questions
v253: Today page (Moon, ISS live + NASA Spot the Station, APOD, word, fact, birthdays, number, riddle, place, mission, special days, streak)
v254: Today page read-aloud tidy-up for names with initials
v255: Cambridge Stage 8 maths 30 → 50 lessons (cam8x_*)
v256: Cambridge Stage 8 science 22 → 33 lessons (c8x_*)
v257: L2Y year-by-year topics for fre/por/man grade indexes 5–8 (96 topics)
v258: Cambridge Stage 9 maths 35 → 48 lessons (cam9x_*)
v259: L2Y2 young-learner topics for fre/por/man grade indexes 1–3 (72 topics)
v260: L2Y3 advanced topics for fre/por/man grade indexes 10–11 (48 topics)
v261: Cambridge Stage 9 science 21 → 30 lessons (c9x_*)
- v262 (2026-12-22): Chess game (games/chess) + Games menu after Career Compass in the learning app.
- v263 (2026-12-22): Family account (email + password sign-in, progress follows the parent to any device); Firebase project curiosity-cove-1bd6b.
- v264 (2026-12-22): CAPS Grade 5 English HL 10 → 26 lessons (g5x_*), term plan set.
- v265 (2026-12-22): CAPS Grade 6 English HL 11 → 27 lessons (g6x_*), term plan set.
- v266 (2026-12-22): CAPS Grade 7 English HL 11 → 27 lessons (g7x_*), term plan set.
- v267 (2026-12-22): CAPS Grade 8 English HL 11 → 27 lessons (g8x_*), term plan set.
- v268 (2026-12-22): Cambridge English Stage 7 16 → 27, Stage 8 18 → 28, Stage 9 18 → 24 (reusing the new CAPS lessons).
- v269 (2026-12-22): CAPS Grade 5 Social Sciences 10 → 21 lessons (g5s_*), term plan updated.
- v270 (2026-12-22): CAPS Grade 6 Social Sciences 10 → 20 lessons (g6s_*), term plan updated.
- v271 (2026-12-22): CAPS Grade 7 Social Sciences 10 → 20 lessons (g7s_*), term plan updated.
- v272 (2026-12-22): CAPS Grade 8 Social Sciences 9 → 19 lessons (g8s_*), term plan updated.
- v273 (2026-12-22): CAPS Grade 5 Life Skills 12 → 22 lessons (g5l_*), term plan set.
- v274 (2026-12-22): CAPS Grade 6 Life Skills 10 → 20 lessons (g6l_*), term plan set.
- v275 (2026-12-22): CAPS Grade 7 Life Orientation 10 → 20 lessons (g7l_*), term plan set.
- v276 (2026-12-22): CAPS Grade 8 Life Orientation 10 → 20 lessons (g8l_*), term plan set.
- v277 (2026-12-22): CAPS Grade 9 English HL 10 → 21 lessons (g9x_*), term plan set.
v278 — CAPS Grade 9 Social Sciences expanded to 21 lessons (WW2 causes, apartheid laws, Freedom Charter, Sharpeville, 1976, 1980s, negotiations, TRC, map calculations, development indicators, rivers)
v279 — CAPS Grade 9 Life Orientation expanded to 20 lessons (goals, stress, conflict, online safety, diversity, decisions, FITT, study funding, work ethic, environmental health)
v280 — CAPS Grade 7 Technology expanded (design process, levers and MA, five forces, stability, electromagnets, perspective, scale drawing, indigenous technology and bias, processing)
v281 — CAPS Grade 8 Technology expanded (ACCESS FM, exploded views, resistor code, motion and gears, hydraulic calculations, electricity generation, electrical safety, plastics, beams)
v282 — CAPS Grade 9 Technology expanded (projection, series/parallel, semiconductors, power and cost, bicycle, metals, moments, life cycles, control, careers)
v283 — CAPS Grade 7 EMS expanded (scarcity, entrepreneurship, pricing, profit and break-even, marketing, saving and interest, consumer rights, cash book, VAT)
v284 — CAPS Grade 8 EMS expanded (CRJ, CPJ, national budget, payslips, business functions, living standards, insurance, exchange rates, informal sector)
v285 — CAPS Grade 9 EMS expanded (DJ, CJ, GJ, companies and JSE, labour laws, unemployment, compound interest, competition, ethics and CSR, scams)
v286 — CAPS Grade 5 NS&Tech expanded (vertebrates, teeth, biomes, metals and rust, springs, cells and mains, fuel safety, Earth's spheres, SA fossils)
v287 — CAPS Grade 6 NS&Tech expanded (food preservation, decomposers, particle model, dissolving, SA water, circuit diagrams, electricity use, telescopes, Moon and Mars)
v288 — CAPS Grade 8 NS expanded (energy pyramids, immunity, density, expansion and pressure, formulas, conservation of mass, lenses and the eye, gravity)
v289 — CAPS Grade 7 NS expanded (pollination, seeds, biodiversity, distillation, periodic patterns, efficiency, renewables, eclipses, tides)
v290 — CAPS Grade 4 NS&Tech expanded (fair test, raw materials, recycling, strengthening, energy in/out, pitch and volume, the Sun)
v291 — CAPS Grade 9 NS expanded (excretion, nervous system, hormones, neutralisation, resistance factors, non-contact forces, climate change)
v292 — CAPS Grade 5 Afrikaans FAL expanded (vraagwoorde, voorsetsels, adjectives, comparisons, diminutives, future tense, time, opposites, e-pos)
v293 — CAPS Grade 6 Afrikaans FAL expanded (numbers, STOMPI, compounds, helping verbs, idioms, shopping, friendly letter, adverts, story writing)
v294 — CAPS Grade 7 Afrikaans FAL expanded (adverbs, possession, beeldspraak, phone, directions, gender, abbreviations, diacritics)
v295 — Parent account needed on the website (switches on once Firebase email sign-in works), demo (2 lessons per subject), paywall, owner account, subscription backend for Paystack, Games by age group, website copy rewritten
v296 — Trophy room, goals and rewards
v297 — More in Today: daily five, big questions, reads, history, talk
v298 — International lessons for the eight other curricula
- v299 (2026-12-22): CAPS Grade 8 Afrikaans FAL 10 → 18 lessons (g8a_*): betreklike voornaamwoorde, skeibare werkwoorde, intensiewe vorme, spreekwoorde, instruksies en resepte, opsomming, die onderhoud, voor- en agtervoegsels; openings, hints and written answers (loose marking). Regulation check: no changes. Next: CAPS Grade 9 Afrikaans FAL (10 lessons), then Creative Arts Grade 8.
v300: site closed to everyone except the owner (lock.js, tools/lock_pages.py)
v301 — CAPS Grade 9 Afrikaans FAL: 9 new lessons (12 to 21)
v302 — Coding and Robotics Grades 8 and 9: 16 new lessons, with code boxes
v303 — CAPS Grade 10 Life Sciences: 11 new lessons (12 to 23)
v304 — Monthly supply list in the Parents corner
v305 — CAPS Grade 10 Mathematics and Geography: 16 new lessons
v306 — CAPS Grade 10 English: 9 new lessons (13 to 22)
v307 — CAPS Grade 10 History and Life Orientation: 16 new lessons
v308 — Reading Library: 37 new books
v309 — Grade 1 English and Maths: 22 new lessons for every curriculum
v310 — Grade 2 English and Maths: 24 new lessons for every curriculum
v311 — Grade 3 English and Maths: 23 new lessons for every curriculum
v312 — My own pace, bring-back practice and optional Christian verse of the week
v313 — Science for Grades 1 to 3: 24 new lessons for Cambridge and the other countries
v314 — Social Studies for Grades 1 to 3: 24 new lessons for Cambridge and eight other countries
v315 — Afrikaans Grades 1 to 3: 24 new lessons
v316 — Coding Grades 1 to 3: 18 new lessons without a computer
v317 — Social Studies Grades 4 and 5: 20 new lessons for Cambridge and eight other countries
v318 — Spanish Grades 1 to 3: 18 new lessons
v319 — Art Studio: 25 new projects for Grades 1, 2, 3, 5 and 6
v320 — Coding Grades 6 and 7: 16 new lessons
v321 — Spanish Grades 4 to 6: 18 new lessons; Python code keeps its indents
v322 — Social Studies Grades 6 to 9: 24 new lessons for Cambridge and eight other countries
v323 — Creative Arts Grades 8 and 9: 16 new lessons in art, music, drama and dance
v324 — Grade 11 Life Sciences, Geography and History: 24 new lessons
v325 — Grade 12 Life Sciences, Geography and History: 24 new lessons
v326 — Grades 11 and 12 Accounting and Business Studies: 29 new lessons
v327 — Grades 11 and 12 English: 16 new lessons
v328 — Grade 12 Physical Sciences and Coding Grades 10-12: 27 new lessons
v329 — Grade 10 Accounting and Business Studies: 16 new lessons
v330 — Afrikaans Grades 10-12: 18 new lessons
v331 — Life Orientation Grades 11 and 12: 16 new lessons
v332 — Spanish Grades 7-9 and Grade 11 Physical Sciences: 26 new lessons
v333 — Economics Grades 10-12: 16 new lessons with graphs
v334 — Maths Grades 11 and 12: 20 exam-level lessons with graphs
v335 — Spanish Grades 10-12: 12 new lessons
v336 — Marble pictures wrap on small phones
v337 — Maths Grade 10: 13 exam-level lessons with graphs
v338 — Six Grade 12 practice papers with memos; minus signs now count in exam marking
v339 — Grade 12 practice papers for Business, Economics, Geography, History and English; decimal point counts in marking
v340 — Mathematics practice papers 1 and 2 for Grades 10 and 11
v341 — Practice papers for Physical Sciences, Life Sciences and Accounting, Grades 10 and 11
v342 — Practice papers for Grades 8 and 9; units typed after a number are accepted
v343 — Practice papers for Business, Economics, Geography, History and English, Grades 10 and 11
v344 — Afrikaans practice papers for Grades 8 to 12
v345 — Grade 7 practice papers and an international edition for the other curricula
v346 — Papers for ages 8 to 12 in all curricula; stricter per cent marking
v347 — Second set of Maths and Physical Sciences practice papers, Grades 10 to 12
v348 — Grade 10 Physical Sciences: 12 exam-level lessons
v349 — Technology practice papers for Grades 7 to 9
v350 — Science and Technology papers for the other curricula; correct Cambridge notice
v351 — Second set of Life Sciences and Accounting papers; Accounting papers for all curricula
v352 — Life Sciences Grades 11 and 12: 16 exam-level lessons
v353 — Other countries: own emergency numbers, road rule, currency and a card with South African names
v354 — Coin lessons with each country's own coins and notes
v355 — Practice papers set 2: Business, Economics, Geography Grades 10-12, also for the other curricula
v356 — Practice papers set 2: History and English Grades 10-12, also for the other curricula
v357 — Grade 11 Accounting, Business and Economics: 8 exam-level lessons
v358 — Grade 12 Accounting, Business and Economics: 10 exam-level lessons
v359 — US curriculum: 14 lessons on US units, civics and history
v360 — UK curriculum: 11 lessons on Roman numerals, imperial units and British history
v361 — Sign out button everywhere; sign-in needed for every visit
v362 — own lessons for Australia, New Zealand, Canada, India and Singapore
v363 — UK grammar Years 4 to 6, more UK and US history
v364 — exam-level Geography and History, Grades 11 and 12
v365 — more one-country lessons, bar models and lakhs
v366 — screens fit narrow phones; families on a shared device stay separate
v367 — Life Orientation practice papers, Grades 7 to 12
v368 — exam-level English, Grades 11 and 12
v369 — 24 country lessons for grades that had none
v370 — Practice papers: Creative Arts, Coding and Spanish
v371 — Visual Arts for Grades 10 to 12: 21 lessons
v372 — Art Studio: 22 more projects for Grades 1 to 6
v373 — Money and business lessons in local currency; Visual Arts papers
v374 — Money lessons: names for the family's own country
v375 — Social Studies Grade 4 and Coding Grades 4 and 5: 26 lessons
v376 — Life skills for the last two years and Social Studies for the first three
v377 — Second Mathematics paper for Grades 4 to 9
v378 — Second English paper for Grades 4 to 9
v379 — Second Natural Sciences paper for Grades 4 to 9
v380 — Second Social Sciences paper for Grades 4 to 9
v381 — Second Afrikaans paper for Grades 4 to 9
v382 — Second EMS and Technology papers for Grades 7 to 9
v383 — Second Life Orientation paper for Grades 7 to 12
v384 — Second Coding paper for Grades 7 to 12
v385 — Second Afrikaans papers Grades 10 to 12 and Spanish papers Grades 7 to 12
v386 — 31 new art lessons for Grades 7 to 11
v387 — Second practice papers for Creative Arts and Visual Arts
v388 — 21 new coding lessons for Grades 10 to 12
v389 — 18 new Spanish lessons for Grades 10 to 12
v390 — 12 new Life Skills lessons for Grade 2
v391 — New subject: Mathematical Literacy, Grade 10
v392 — Mathematical Literacy Grade 11
v393 — Mathematical Literacy Grade 12
v394 — Practice papers for Mathematical Literacy, papers grouped by subject
v395 — 17 new maths lessons for Grades 8 and 9
v396 — 12 new Afrikaans lessons for Grades 10 to 12
v397 — 11 new English lessons for Grades 9 and 10
v398 — 20 new Grade 10 lessons in five content subjects
v399 — Two more teaching pages in 34 Economics lessons
v400 — More teaching in 37 short Mathematics lessons
v401 — More teaching in 49 short science lessons
v402 — More teaching in 45 short EMS, commerce, geography and history lessons
v403 — More teaching in 23 short Technology lessons
v404 — More teaching in the short Afrikaans lessons, and older Afrikaans mistakes corrected
v405 — Decimal commas everywhere in CAPS lessons, no twin questions, and more teaching in the shortest lessons of Grades 1 to 5
v406 — Grade 4: 94 new teaching pages in Mathematics, Natural Sciences and Social Sciences
v407 — Grade 5: 46 new teaching pages in Mathematics, Natural Sciences and Social Sciences
v408 — Grade 6: 54 new teaching pages in Mathematics, Natural Sciences, English and Social Sciences
v409 — Afrikaans Grades 4 to 6: 74 new teaching pages in 37 lessons
v410 — Endless practice: new numbers every time in the maths lessons
v411 — Twenty new Natural Sciences lessons for Grades 4 to 6
v412 — Twenty new Social Sciences lessons for Grades 5 and 6
v413 — Twenty-two new Natural Sciences lessons for Grades 7 and 8
v414 — Eleven new Natural Sciences lessons for Grade 9
v415 — Thirteen new Social Sciences lessons for Grade 7
v416 — Fourteen new Social Sciences lessons for Grade 8
v417 — Fourteen new Social Sciences lessons for Grade 9
v418 — Stage 5 (age 9 to 10): 39 lessons with more teaching, examples and pictures
v419 — Age 10 to 11: 26 maths and science lessons with more teaching, examples and pictures
v420 — Age 10 to 11: 21 history and geography lessons with more teaching, examples and pictures
v421 — Age 10 to 11: 21 English lessons with more teaching, examples and pictures
v422 — Age 11 to 12: 26 maths lessons with more teaching, examples and pictures
v423 — Age 11 to 12: 25 science and social science lessons with more teaching, examples and pictures
v424 — Age 11 to 13: 17 English lessons with more teaching, examples and pictures
v425 — Age 12 to 13: 20 maths lessons with more teaching, examples and pictures
v426 — Age 12 to 13: 25 science, history and geography lessons with more teaching, examples and pictures
v427 — Age 12 to 13: 30 English, EMS and Technology lessons with more teaching, examples and pictures
v428 — Age 13 to 14: 21 maths and science lessons with more teaching, examples and pictures
v429 — Age 13 to 14: 24 history, geography and English lessons with more teaching, examples and pictures
v430 — Age 13 to 14: 18 EMS and Technology lessons with more teaching, examples and pictures
v431 — Age 14 to 15: 18 English and science lessons with more teaching, examples and pictures
v432 — Age 14 to 15: 17 history and geography lessons with more teaching, examples and pictures
v433 — Age 14 to 15: 20 Technology and EMS lessons with more teaching, examples and pictures
v434 — Cambridge Stage 5 science: 14 lessons with more teaching, examples and pictures
v435 — Cambridge Stage 5 science, part 2: 18 lessons with more teaching, examples and pictures
v436 — Cambridge Stage 6 science: 12 lessons with more teaching, examples and pictures
v437 — Cambridge Stage 6 science, part 2: 15 lessons with more teaching, examples and pictures
v438 — Cambridge Stage 7 science: 17 lessons with more teaching, examples and pictures
v439 — Stage 7 and CAPS Grade 6-7 science: 10 lessons with more teaching, examples and pictures
v440 — Cambridge Stage 8 science: 11 lessons with more teaching, examples and pictures
v441 — Cambridge Stage 8 science, part 2: 11 lessons with more teaching, examples and pictures
v442 — Cambridge Stage 8 science, part 3: 11 lessons with more teaching, examples and pictures
v443 — Cambridge Stage 9 science, part 1: nine lessons with more teaching, examples and pictures
v444 — Cambridge Stage 9 science, part 2: ten lessons on living things and chemistry with more teaching and examples
v445 — Cambridge Stage 9 science, part 3: eleven lessons on matter, energy, Earth and space with more teaching and examples
v446 — Cambridge Stage 5 mathematics: 14 lessons with more teaching, examples and pictures
v447 — Stage 5 and CAPS Grades 4 to 7 mathematics: 14 lessons with more teaching, examples and pictures
v448 — Cambridge Stage 6 mathematics, part 1: 11 lessons with more teaching, examples and pictures
v449 — Cambridge Stage 6 mathematics, part 2: 11 lessons with more teaching, examples and pictures
v450 — Grade 7 and Stage 7 mathematics, part 1: nine lessons with more teaching, examples and pictures
v451 — Mathematics Grades 4, 5 and 7: 14 lessons with more teaching, examples and pictures
v452 — Mathematics Grade 8: 13 lessons with more teaching, examples and pictures; points written as (3, 5) outside CAPS
v453 — Cambridge Stage 8 mathematics, part 1: 11 lessons with more teaching, examples and pictures
v454 — Cambridge Stage 8 mathematics, part 2: 10 lessons with more teaching, examples and pictures
v455 — Cambridge Stage 9 mathematics, part 1: 12 lessons with more teaching, examples and pictures
v456 — Cambridge Stage 9 mathematics, part 2: 13 lessons with more teaching, examples and pictures
v457 — Mathematics Grade 9, part 1: 13 lessons with more teaching, examples and pictures
v458 — Mathematics Grade 9, part 2: 10 lessons with more teaching, examples and pictures
v459 — English Stage 5: 13 lessons with more teaching, examples and pictures
v460 — English Grade 4: 12 lessons with more teaching, examples and pictures
v461 — English Grades 4 and 6: 12 lessons with more teaching, examples and pictures
v462 — English Grade 5 and Stage 6: 14 lessons with more teaching, examples and pictures
v463 — English Grade 6: 6 lessons with pictures and more teaching
v464 — English Grades 6 and 7: 6 lessons with pictures and more teaching
v465 — English Grade 7: 5 lessons with pictures and more teaching
v466 — English Grade 7, part 2: 5 lessons with pictures and more teaching
v467 — English Grade 7 and Stage 7: 6 lessons with more teaching, examples and pictures
v468 — English Stage 8: 9 lessons with more teaching, examples and pictures
v469 — English Stage 9: 8 lessons with more teaching, examples and pictures
v470 — English Grade 8: 9 lessons with more teaching, examples and pictures
v471 — English Grade 9: 12 lessons with more teaching, examples and pictures
v472 — Global Perspectives Stage 5: 8 lessons with more teaching, examples and pictures
v473 — Global Perspectives Stage 5: 11 more lessons with more teaching, examples and pictures
v474 — Global Perspectives Stage 6: 8 lessons with more teaching, examples and pictures
v475 — Global Perspectives Stage 4: 8 lessons with more teaching, examples and pictures
v476 — Natural Sciences Grades 4 to 6: 8 lessons with more teaching, examples and pictures
v477 — Natural Sciences Grades 7 and 8: 8 lessons with more teaching, examples and pictures
v478 — Natural Sciences Grade 9: 6 lessons with more teaching, examples and pictures
v479 — Social Sciences Grade 4: 9 geography lessons with more teaching, examples and pictures
v480 — Social Sciences Grade 4: 8 history lessons with more teaching, examples and pictures
v481 — Social Sciences Grade 5: ten lessons go deeper
v482 — Social Sciences Grade 6: eight lessons go deeper
v483 — Social Sciences Grade 7: ten lessons go deeper
v484 — Social Sciences Grade 8: nine lessons go deeper
v485 — Social Sciences Grade 9: ten lessons go deeper
v486 — Technology and EMS: the thinnest lessons get three more pages
v487 — Cambridge money and business: eleven lessons go deeper
v488 — Coding Grade 4 goes deeper, part 1
v489 — Coding Grade 4 goes deeper, part 2
v490 — Coding Grade 5 goes deeper, part 1
v491 — Coding Grade 5 goes deeper, part 2
v492 — Coding Grade 6 goes deeper, part 1
v493 — Coding Grade 6 goes deeper, part 2
v494 — Coding Grade 7 goes deeper, part 1
v495 — Coding Grade 7 goes deeper, part 2
v496 — Coding Grade 8 goes deeper, part 1
v497 — Coding Grade 8 goes deeper, part 2
v498 — Coding Grade 9 goes deeper, part 1
v499 — Coding Grade 9 goes deeper, part 2
v500 — Coding Grade 10 goes deeper, part 1
v501 — Coding Grade 10 goes deeper, part 2
v502 — Coding Grade 10 goes deeper, part 3
v503 — Coding Grade 11 goes deeper, part 1
v504 — Coding Grade 11 goes deeper, part 2
v505 — Coding Grade 11 goes deeper, part 3
v506 — Coding Grade 12 goes deeper, part 1
v507 — Coding Grade 12 goes deeper, part 2
v508 — Coding Grade 12 goes deeper, part 3
v509 — Life Skills Grade 4 goes deeper, part 1
v510 — Life Skills Grade 4 goes deeper, part 2
v511 — Life Skills Grade 5 goes deeper, part 1
v512 — Life Skills Grade 5 goes deeper, part 2
v513 — Life Skills Grade 5 goes deeper, part 3
v514 — Life Skills Grade 6 goes deeper, part 1
v515 — Life Skills Grade 6 goes deeper, part 2
v516 — Life Skills Grade 6 goes deeper, part 3
v517 — Life Orientation Grade 7 goes deeper, part 1
v518 — Life Orientation Grade 7 goes deeper, part 2
v519 — Life Orientation Grade 7 goes deeper, part 3
v520 — Life Orientation Grade 8 goes deeper, part 1
v521 — Life Orientation Grade 8 goes deeper, part 2
v522 — Life Orientation Grade 8 goes deeper, part 3
v523 — Life Orientation Grade 9 goes deeper, part 1
v524 — Life Orientation Grade 9 goes deeper, part 2
v525 — Life Orientation Grade 9 goes deeper, part 3
v526 — Mathematics Grade 10 goes deeper, part 1
v527 — Mathematics Grade 10 goes deeper, part 2
v528 — Mathematics Grade 10 goes deeper, part 3
v529 — Mathematics Grade 10 goes deeper, part 4
v530 — Mathematics Grade 10 goes deeper, part 5
v531 — Mathematics Grade 10 complete, Grade 11 goes deeper, part 1
v532 — Mathematics Grade 11 goes deeper, part 2
v533 — Mathematics Grade 11 goes deeper, part 3
v534 — Mathematics Grade 11 goes deeper, part 4
v535 — Mathematics Grade 11 complete, Grade 12 goes deeper, part 1
v536 — Mathematics Grade 12 goes deeper, part 2
v537 — Mathematics Grade 12 goes deeper, part 3
v538 — Mathematics Grade 12 goes deeper, part 4
v539 — Physical Sciences Grade 10 goes deeper, part 1
v540 — Physical Sciences Grade 10 goes deeper, part 2
v541 — Physical Sciences Grade 10 goes deeper, part 3
v542 — Physical Sciences Grade 10 goes deeper, part 4
v543 — Physical Sciences Grade 11 goes deeper, part 1
v544 — Physical Sciences Grade 11 goes deeper, part 2
v545 — Physical Sciences Grade 11 goes deeper, part 3
v546 — Physical Sciences Grade 12 goes deeper, part 1
v547 — Physical Sciences Grade 12 goes deeper, part 2
v548 — Physical Sciences Grade 12 goes deeper, part 3
v549 — Life Sciences Grade 10 goes deeper, part 1
v550 — Life Sciences Grade 10 goes deeper, part 2
v551 — Life Sciences Grade 10 complete, part 3
v552 — Life Sciences Grade 11 goes deeper, part 1
v553 — Life Sciences Grade 11 goes deeper, part 2
v554 — Life Sciences Grade 11 complete, part 3
v555 — Life Sciences Grade 12 goes deeper, part 1
v556 — Life Sciences Grade 12 goes deeper, part 2
v557 — Life Sciences Grade 12 complete, part 3
v558 — Mathematical Literacy Grade 10 goes deeper, part 1; long pages shown in paragraphs
v559 — Mathematical Literacy Grade 10 goes deeper, part 2
v560 — Mathematical Literacy Grade 10 complete, part 3
v561 — Mathematical Literacy Grade 11 goes deeper, part 1
v562 — Mathematical Literacy Grade 11 goes deeper, part 2
v563 — Mathematical Literacy Grade 12 goes deeper, part 1
v564 — Mathematical Literacy Grade 12 goes deeper, part 2
v565 — Accounting Grade 10 goes deeper, part 1
v566 — Accounting Grade 10 goes deeper, part 2
v567 — Accounting Grade 11 goes deeper, part 1
v568 — Accounting Grade 11 goes deeper, part 2
v569 — Accounting Grade 12 goes deeper, part 1
v570 — Accounting Grade 12 goes deeper, part 2
v571 — Economics Grade 10 goes deeper, part 1
v572 — Economics Grade 10 goes deeper, part 2
v573 — Economics Grade 10 and 11 go deeper
v574 — Economics Grade 11 goes deeper, part 1
v575 — Economics Grade 11 goes deeper, part 2
v576 — Economics Grade 12 goes deeper, part 1
v577 — Economics Grade 12 goes deeper, part 2
v578 — Economics Grade 12 goes deeper, part 3
v579 — Business Studies Grade 10 goes deeper, part 1
v580 — Business Studies Grade 10 goes deeper, part 2
v581 — Business Studies Grade 10 goes deeper, part 3
v582 — Business Studies Grade 11 goes deeper, part 1
v583 — Business Studies Grade 11 goes deeper, part 2
v584 — Business Studies Grade 12 goes deeper, part 1
v585 — Business Studies Grade 12 goes deeper, part 2
v586 — Geography Grade 10 goes deeper, part 1
v587 — Geography Grade 10 goes deeper, part 2
v588 — Geography Grade 11 goes deeper, part 1
v589 — Geography Grade 11 goes deeper, part 2
v590 — Geography Grade 12 goes deeper, part 1
v591 — Geography Grade 12 goes deeper, part 2: Geography complete
v592 — History Grade 10 goes deeper, part 1
v593 — History Grade 10 goes deeper, part 2
v594 — History Grade 11 goes deeper, part 1
v595 — History Grade 11 goes deeper, part 2
v596 — History Grade 12 goes deeper, part 1
v597 — History Grade 12 goes deeper, part 2: History complete
v598 — English Grade 10 goes deeper, part 1
v599 — English Grade 10 goes deeper, part 2: Grade 10 complete
v600 — English Grade 11 goes deeper, part 1
v601 — English Grade 11 goes deeper, part 2: Grade 11 complete
v602 — English Grade 12 goes deeper, part 1
v603 — English Grade 12 goes deeper, part 2: English complete
v604 — Life Orientation Grade 10, part 1: deeper teaching
v605 — Life Orientation Grade 10, part 2: deeper teaching and pictures
v602b — New subject: Tourism (CAPS FET elective), Grade 10 Term 1: 8 lessons on tourism sectors (tourists and day visitors, types of tourists and profiles, transport, accommodation and TGCSA grading, room and meal terms, food and beverage, attractions, public and private sector) with pictures, openings and written answers. Regulation check 25 Dec: no changes.
v606 — Life Orientation Grade 11, part 1: deeper teaching and pictures
v607 — Life Orientation Grade 11, part 2: deeper teaching and pictures
v608 — Life Orientation Grade 11, part 3: deeper teaching and pictures
v609 — Life Orientation Grade 12, part 1: deeper teaching and pictures
v610 — Life Orientation Grade 12, part 2: deeper teaching and pictures
v611 — Life Orientation Grade 12, part 3: deeper teaching and pictures
v613 — Natural Sciences Grades 4 and 5: the newer lessons go deeper
v614 — Social Sciences Grade 5: the newer lessons go deeper
v615 — Grade 6 science and social sciences: the newer lessons go deeper, part 1
v616 — Grade 6 social sciences and Grade 7 science: the newer lessons go deeper
v617 — Grade 7 science and social sciences: the newer lessons go deeper, part 2
v618 — Grade 7 social sciences: the newer lessons go deeper, part 3
v619 — Grade 8 natural sciences: the newer lessons go deeper, part 1
v620 — Grade 8 natural sciences: the newer lessons go deeper, part 2
v621 — Grade 8 social sciences: the newer lessons go deeper, part 1
v622 — Grade 8 social sciences: the newer lessons go deeper, part 2
v623 — Grade 9 natural sciences: the newer lessons go deeper, part 1
v624 — Grade 9 natural sciences: the newer lessons go deeper, part 2
v625 — Grade 9 social sciences: the newer lessons go deeper, part 1
v626 — Grade 9 social sciences: the newer lessons go deeper, part 2
v627 — Other curricula: money lessons, measuring, big numbers and bar models go deeper
v628 — United States: ten social studies lessons go deeper
v629 — Australia and New Zealand: thirteen social studies lessons go deeper
v630 — Canada: seven social studies lessons go deeper
v631 — India and Singapore: twelve social studies lessons go deeper
v632 — United Kingdom: ten history and civics lessons go deeper
v633 — Creative Arts Grade 7: all lessons go deeper, with pictures
v634 — Creative Arts Grade 8: all lessons go deeper, with pictures
v635 — Creative Arts Grade 9: all lessons go deeper, with pictures
v636 — Visual Arts Grade 10: all lessons go deeper, with pictures
v637 — Visual Arts Grade 11: all lessons go deeper, with pictures
v638 — Visual Arts Grade 12 and Tourism Grade 10: all lessons go deeper, with pictures
v639 — Pictures for 87 teaching pages in maths, Grade 4 and Cambridge Stage 5
v640 — Pictures for 87 teaching pages in maths, Grade 5 and Cambridge Stage 6
v641 — Pictures for 85 teaching pages in maths, Grade 6 and Cambridge Stage 7
v642 — Pictures for 101 teaching pages in maths, Grade 7 and Cambridge Stage 8
v643 — Pictures for 105 teaching pages in maths, Grade 8 and Cambridge Stage 9
v644 — Pictures for 88 teaching pages in Grade 9 maths and Grades 10 to 12
v645 — Pictures for 123 teaching pages in science, Grades 4 and 5
v646 — Pictures for 119 teaching pages in science, Grades 6 and 7
v647 — Pictures for 79 teaching pages in science, Grades 8 and 9 and Cambridge Stage 9
v648 — Pictures for 101 teaching pages in social sciences, Grades 4 and 5
v649 — Pictures for 89 teaching pages in social sciences, Grades 6 and 7
v650 — Pictures for 95 teaching pages in social sciences, Grades 8 and 9
v651 — Pictures for 112 teaching pages in economic and management sciences, Grades 7 to 9
v652 — Pictures for 107 teaching pages in technology, Grades 7 to 9
v653 — Pictures for 126 teaching pages in English, Grades 4 and 5 and Stages 5 and 6
v654 — Pictures for 86 teaching pages in English, Grades 6 and 7 and Stages 7 and 8
v655 — Pictures for 120 teaching pages in English, Grades 8 and 9 and Stage 9
v656 — Step drawings for 29 art projects, Grades 4 to 6
v657 — Step drawings for 27 art projects, Grades 1 to 3
v658 — Pictures for all Grade 1 to 3 maths pages
v659 — Pictures for all Grade 1 to 3 English pages
v660 — Pictures for all Grade 1 to 3 science pages
v661 — Dark mode: all cards readable
v662 — Pictures for all Grade 1 to 3 social sciences pages
v663 — Afrikaans Grade 4 deeper: 40 new pages
v664 — Afrikaans Grade 5 deeper: 38 new pages
v665 — Afrikaans Grade 6 deeper: 38 new pages
v666 — Afrikaans Grade 7 deeper: 36 new pages
v667 — Afrikaans Grade 8 deeper: 36 new pages
v668 — Afrikaans Grade 9 deeper: 38 new pages
v669 — Afrikaans Grade 10 deeper: 40 new pages
v670 — Afrikaans Grade 11 deeper: 40 new pages
v671 — Afrikaans Grade 12 deeper: 40 new pages
v672 — Afrikaans and coding for Grades 1 to 3: 42 new pages, 130 pictures
v673 — Pictures for the last three Afrikaans pages
v674 — Spanish for Grades 1 to 3: 48 new pages, 60 pictures
v675 — Spanish Grades 4 and 5 deeper: 64 new pages, 78 pictures
v676 — Spanish Grades 6 and 7 deeper: 64 new pages, 80 pictures
v677 — Spanish Grades 8 and 9 deeper: 64 new pages, 80 pictures
v678 — Spanish Grade 10 deeper: 40 new pages, 50 pictures
v679 — Spanish Grade 11 deeper: 40 new pages, 49 pictures
v680 — Spanish Grade 12 deeper: 40 new pages, 49 pictures
v681 — French Grades 1-3: no more repeats, 52 new pages
v682 — French Grades 4-5: 64 new pages, 12 themes renewed
v683 — French Grade 6: 40 new pages, 12 themes renewed
v684 — French Grade 7: 40 new pages, 12 themes renewed
v685 — French Grade 8: 40 new pages, 12 themes renewed
v686 — French Grade 9: 40 new pages, 12 themes renewed
v687 — French Grade 10: 32 new pages, 12 themes renewed
v688 — French Grade 11: 48 new pages, 16 themes renewed
v689 — French Grade 12: 48 new pages, 16 themes renewed
v690 — Mandarin Grades 1-3: no more repeats, 52 new pages
v691 — Mandarin Grades 4-5: 64 new pages, 12 themes renewed
v692 — Mandarin Grade 6: 40 new pages, 12 themes renewed
v693 — Mandarin Grade 7: 40 new pages, 12 themes renewed
v694 — Mandarin Grade 8: 40 new pages, 12 themes renewed
v695 — Mandarin Grade 9: 40 new pages, 12 themes renewed
v696 — Mandarin Grade 10: 32 new pages, 12 themes renewed
v697 — Mandarin Grade 11: 48 new pages, 16 themes renewed
v698 — Mandarin Grade 12: 48 new pages, 16 themes renewed
v699 — Portuguese Grades 1-3: no more repeats, 52 new pages
v700 — Portuguese Grades 4-5: 64 new pages, 12 themes renewed
v701 — Portuguese Grade 6: 40 new pages, 12 themes renewed
v702 — Portuguese Grade 7: 40 new pages, 12 themes renewed
v703 — Portuguese Grade 8: 40 new pages, 12 themes renewed
v704 — Portuguese Grade 9: 40 new pages, 12 themes renewed
v705 — Portuguese Grade 10: 32 new pages, 12 themes renewed
v706 — Portuguese Grade 11: 48 new pages, 16 themes renewed
v707 — Portuguese Grade 12: 48 new pages, 16 themes renewed
v708 — Maths Grade 1: 60 new teaching pages
v709 — Maths Grade 2: 76 new teaching pages
v710 — Maths Grade 3: 64 new teaching pages, timetable lesson corrected
v711 — English Grade 1: 42 new teaching pages
v712 — English Grade 2: 56 new teaching pages
v713 — English Grade 3: 46 new teaching pages, two corrections
v714 — Science Grades 1 to 3: 108 new teaching pages
v715 — Social sciences Grades 1 to 3: 62 new teaching pages
v716 — Life Skills Grades 1 to 3: 48 new teaching pages
v717 — Typing: 40 new teaching pages, different for each phase
- v718 (2026-12-29): Tourism Grade 10: 8 new lessons to finish Term 1 and cover Term 2 (payment methods in South Africa; map terms, scale and grid references; latitude, longitude, time zones and the date line; types of maps; the map of South Africa; the world map, SADC and tourism regions; distance tables and travel time; domestic tourism and statistics), each with 3 pages, pictures, 8 quiz questions and a written answer. Regulation check: no curriculum changes (CMPC appointed 20 Nov 2026 noted).
v719 — Grade 4 science quizzes: 300 more questions with hints
v720 — Grade 4 social sciences quizzes: 450 more questions with hints
v721 — Cambridge Stage 5 science quizzes: 320 more questions with hints
v722 — Grade 4 and Stage 5 English quizzes: 350 more questions with hints
v723 — Grade 4 Life Skills, Global Perspectives and Coding quizzes: 440 more questions with hints
v724 — Grade 4 Afrikaans and maths quizzes: 350 more questions; road safety corrected
v725 — Grade 5 natural sciences quizzes: 310 more questions with hints
v726 — Grade 5 social sciences quizzes: 530 more questions with hints
v727 — Stage 6 science quizzes: 270 more questions with hints
v728 — Grade 5 and Stage 6 English quizzes: 380 more questions with hints
v729 — Grade 5 Life Skills and Stage 6 Global Perspectives quizzes: 260 more questions
v730 — Grade 5 Afrikaans and coding quizzes: 290 more questions with hints
v731 — Grade 6 science and social sciences quizzes: 700 more questions with hints
- v732 (2027-01-01): Tourism Grade 10 Term 3 (CAPS weeks 1-8): 9 new lessons with 3 pages, pictures, 8 quiz questions, openings and written answers: South Africa's climate, capitals, languages and gateways; attractions of the Eastern Cape, Free State and Gauteng; KwaZulu-Natal and Limpopo; Mpumalanga, Northern Cape and North West; Western Cape; fauna, flora, SANParks and transfrontier parks; luxury private game reserves and national botanical gardens; sustainable tourism (planet, people, profit); responsible tourism. Regulation check: no curriculum changes.
