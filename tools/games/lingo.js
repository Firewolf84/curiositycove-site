/* ---------- Lingo Lagoon ---------- */
var LANGS = DATA.langs, TOPICS = DATA.topics;
VOX_EXT = DATA.ext || {};
var MODES = [['listen', '🎧', 'Listen and tap', 'Hear a word, tap its picture.'], ['read', '👀', 'Read and tap', 'Read a word, tap its picture.'], ['pic', '🖼️', 'Picture to word', 'See a picture, tap its word.']];
var PROMPT = { listen: 'Listen, then tap the right picture.', read: 'Read the word, then tap the right picture.', pic: 'Look at the picture, then tap the right word.', match: 'Find the pairs.' };
function newPlayer() { return { lang: null, st: {}, tricky: {} }; }
function langOf(code) { return LANGS.filter(function (l) { return l[0] === code; })[0]; }
function word(w, lg) { return w[lg]; }
function line(w, lg) { return lg + ':' + w[lg]; }
function enOf(w, lg) { return lg === 'zh' && w.zhen ? w.zhen : w.en; }
function picHtml(w, big) { var k = big === 'small' ? ' small' : big ? ' big' : ''; return w.sw ? '<span class="swatch' + k + '" style="background:' + w.sw + '" aria-label="' + esc(w.en) + '"></span>' : '<span class="pic' + k + '" aria-label="' + esc(w.en) + '">' + w.e + '</span>'; }
function wordHtml(w, lg, cls) { return '<span class="wd ' + (cls || '') + '">' + esc(w[lg]) + (lg === 'zh' ? '<small class="py">' + esc(w.py) + '</small>' : '') + '</span>'; }
function topicStars(p, lg, t) { var s = p.st[lg + ':' + t.id] || {}, n = 0; MODES.forEach(function (m) { if ((s[m[0]] || 0) >= 0.8) n++; }); return n; }
function trickyList(p, lg) { var tr = p.tricky[lg] || {}; return Object.keys(tr).filter(function (k) { return tr[k] > 0; }).sort(function (a, b) { return tr[b] - tr[a]; }); }
function wordByKey(k) { var m = k.split('#'), t = TOPICS.filter(function (x) { return x.id === m[0]; })[0]; return t ? t.words[+m[1]] : null; }

/* ---------- home ---------- */
VIEWS.home = function () {
  var p = me(); if (!p.lang) return VIEWS.langs({ first: true });
  var L = langOf(p.lang), tr = trickyList(p, p.lang).length, total = 0;
  TOPICS.forEach(function (t) { total += topicStars(p, p.lang, t); });
  return bar('Lingo Lagoon') +
    '<div class="hero"><h1>🗣️ Lingo Lagoon</h1><p>Learning <b>' + esc(L[4]) + '</b> with Miss Emma: ' + esc(L[2]) + '</p><p class="small">⭐ ' + total + ' of ' + TOPICS.length * 3 + ' stars</p>' +
    '<button class="yel" data-go="langs" style="min-height:44px;margin-top:6px">🌍 Change language</button></div>' +
    greeting(p) + (tr ? '<div class="menu"><button class="yel" data-act="trickyRound"><span class="ic">🎯</span><span>My tricky words (' + tr + ')<small>Words you are still learning.</small></span></button></div>' : '') +
    '<div class="topics">' + TOPICS.map(function (t, i) { return '<button class="topic" data-act="openTopic" data-i="' + i + '"><span class="ic">' + t.icon + '</span><b>' + esc(t.title) + '</b>' + stars(topicStars(p, p.lang, t)) + '</button>'; }).join('') + '</div>' +
    '<div class="menu"><button data-go="gate" data-ctx=\'{"to":"grown"}\'><span class="ic">⚙️</span><span>Grown-ups<small>Players, voices, how it works.</small></span></button></div>';
};
VIEWS.langs = function (c) {
  var p = me();
  return bar('Choose a language', c && c.first ? '' : 'home') + '<div class="card"><h3>Which language would you like to learn?</h3>' +
    LANGS.map(function (l) { return '<button class="wide lang' + (p.lang === l[0] ? ' on' : '') + '" data-act="pickLang" data-l="' + l[0] + '"><b>' + esc(l[1]) + '</b><span>' + esc(l[2]) + '</span></button>'; }).join('') +
    '<p class="small mut">You can change language any time. Stars are kept for each language.</p></div>';
};
ACTS.pickLang = function (t) { var p = me(); p.lang = t.getAttribute('data-l'); save(); go('home'); };
ACTS.openTopic = function (t) { go('topic', { ti: +t.getAttribute('data-i') }); };

/* ---------- a topic ---------- */
VIEWS.topic = function (c) {
  var p = me(), t = TOPICS[c.ti], s = p.st[p.lang + ':' + t.id] || {};
  return bar(t.icon + ' ' + esc(t.title), 'home') + '<div class="menu">' +
    '<button class="prim" data-act="learnWords"><span class="ic">📖</span><span>Learn the words<small>Tap each card to hear it. Start here.</small></span></button>' +
    MODES.map(function (m) { var b = s[m[0]]; return '<button data-act="quiz" data-m="' + m[0] + '"><span class="ic">' + m[1] + '</span><span style="flex:1">' + m[2] + '<small>' + m[3] + '</small></span>' + (b != null ? '<span class="chip">' + (b >= 0.8 ? '⭐ ' : '') + Math.round(b * 100) + '%</span>' : '') + '</button>'; }).join('') +
    '<button data-act="matchGame"><span class="ic">🧩</span><span style="flex:1">Match pairs<small>Join each picture to its word.</small></span>' + (s.match ? '<span class="chip">✓</span>' : '') + '</button></div>' +
    '<p class="small mut center">Score 80% or more in a game to win its star.</p>';
};
ACTS.learnWords = function () { go('learn', { ti: ctx.ti }); };
VIEWS.learn = function (c) {
  var p = me(), t = TOPICS[c.ti], lg = p.lang;
  return bar('📖 ' + esc(t.title), 'topic', '', { ti: c.ti }) + teacher('<p>Let\'s learn ' + esc(t.title.toLowerCase()) + ' in ' + esc(langOf(lg)[4]) + '! Tap each card to hear the word. Say it out loud after me.</p>', 'hello small') + '<div class="cards">' +
    t.words.map(function (w, i) { return '<button class="lcard" data-act="hearCard" data-i="' + i + '">' + picHtml(w) + wordHtml(w, lg) + '<small class="en">' + esc(enOf(w, lg)) + '</small></button>'; }).join('') + '</div>' +
    '<p><button class="prim wide" data-act="quiz" data-m="listen">🎧 I\'m ready: Listen and tap</button></p>';
};
AFTER.learn = function () { say('Tap each card to hear the word. Say it out loud after me.'); };
ACTS.hearCard = function (t) { var p = me(), w = TOPICS[ctx.ti].words[+t.getAttribute('data-i')]; t.classList.add('heard'); say(line(w, p.lang)); };

/* ---------- quiz rounds ---------- */
function startQuiz(mode, items, title, ti) {
  go('quiz', { mode: mode, ti: ti, title: title, items: items, n: items.length, i: 0, right: 0, again: {}, phase: 'ask', first: true });
}
ACTS.quiz = function (t) { var ti = ctx.ti, tp = TOPICS[ti]; startQuiz(t.getAttribute('data-m'), shuffle(tp.words.map(function (w, i) { return { w: w, k: tp.id + '#' + i, ti: ti }; })), tp.icon + ' ' + tp.title, ti); };
ACTS.trickyRound = function () { var p = me(), ks = trickyList(p, p.lang).slice(0, 10); if (!ks.length) return; startQuiz('listen', shuffle(ks.map(function (k) { var w = wordByKey(k); return w ? { w: w, k: k, ti: TOPICS.map(function (x) { return x.id; }).indexOf(k.split('#')[0]) } : null; }).filter(Boolean)), '🎯 Tricky words', -1); };
function choicesFor(c) {
  if (c.opts && c.optsFor === c.i) return c.opts;
  var it = c.items[c.i], pool = (it.ti >= 0 ? TOPICS[it.ti].words : TOPICS.reduce(function (a, t) { return a.concat(t.words); }, [])).filter(function (w) { return w !== it.w; });
  c.opts = shuffle([it.w].concat(shuffle(pool).slice(0, 3))); c.optsFor = c.i; return c.opts;
}
VIEWS.quiz = function (c) {
  var p = me(), lg = p.lang, it = c.items[c.i], opts = choicesFor(c), done = c.phase !== 'ask';
  var h = '<div class="row" style="margin:4px 0 8px"><div class="prog" style="flex:5"><i style="width:' + Math.round(100 * Math.min(c.i, c.n) / c.n) + '%"></i></div><div style="flex:0 0 auto">' + Math.min(c.i + 1, c.n) + '/' + c.n + (c.i >= c.n ? ' +' : '') + '</div></div>';
  var q = c.mode === 'listen' ? '<button class="sky hearbig" data-act="hearQ" aria-label="Hear the word">🔊</button>' + (done ? '<div>' + wordHtml(it.w, lg, 'big') + '</div>' : '<p class="small mut">Tap 🔊 to hear it again</p>')
    : c.mode === 'read' ? wordHtml(it.w, lg, 'huge') : picHtml(it.w, true);
  h += '<div class="card center qbox">' + q + '</div>';
  var cls = function (w) { return done ? (w === it.w ? ' right' : (w === c.picked ? ' wrong' : '')) : ''; };
  if (c.mode === 'pic') h += '<div class="grid2">' + opts.map(function (w, i) { return '<button class="opt optw' + cls(w) + '" data-act="pick" data-i="' + i + '"' + (done ? ' disabled' : '') + '>' + wordHtml(w, lg) + '</button>'; }).join('') + '</div>';
  else h += '<div class="grid2">' + opts.map(function (w, i) { return '<button class="opt optp' + cls(w) + '" data-act="pick" data-i="' + i + '"' + (done ? ' disabled' : '') + '>' + picHtml(w) + '</button>'; }).join('') + '</div>';
  if (c.phase === 'right') h += teacher('<p>' + esc(c.msg) + '</p>', 'cheer small pop');
  if (c.phase === 'wrong') h += teacher('<p>' + esc(c.coach) + ' ' + picHtml(it.w, 'small') + ' is <b>' + esc(it.w[lg]) + '</b>' + (lg === 'zh' ? ' (' + esc(it.w.py) + ')' : '') + '. Say it after me.</p><p class="small mut">' + esc(talk('againEnd')) + '</p>', 'coach pop') + '<button class="prim wide" data-act="nextQ">Next ▶</button>';
  return bar(esc(c.title), c.ti >= 0 ? 'topic' : 'home', '', c.ti >= 0 ? { ti: c.ti } : null) + h;
};
AFTER.quiz = function (c) {
  if (c.phase !== 'ask') return;
  var p = me(), it = c.items[c.i];
  if (c.first) { c.first = false; say(c.mode === 'listen' ? [PROMPT.listen, line(it.w, p.lang)] : PROMPT[c.mode]); return; }
  if (c.mode === 'listen') say(line(it.w, p.lang));
};
ACTS.hearQ = function () { var c = ctx, p = me(); say(line(c.items[c.i].w, p.lang)); };
ACTS.pick = function (t) {
  var c = ctx, p = me(), it = c.items[c.i], w = choicesFor(c)[+t.getAttribute('data-i')], tr = p.tricky[p.lang] || (p.tricky[p.lang] = {});
  if (c.phase !== 'ask') return; c.picked = w;
  if (w === it.w) {
    if (!it.again) { c.right++; if (tr[it.k]) { tr[it.k]--; if (tr[it.k] <= 0) delete tr[it.k]; } }
    c.streak = it.again ? 0 : (c.streak || 0) + 1; var pr = praise(c, !!it.again, null);
    save(); c.phase = 'right'; c.msg = pr.text; render(); ding(); say(pr.big ? [line(it.w, p.lang), pr.line] : line(it.w, p.lang));
    setTimeout(function () { if (screen === 'quiz' && ctx === c) ACTS.nextQ(); }, 1400); return;
  }
  tr[it.k] = (tr[it.k] || 0) + 1;
  if (!it.again) c.items.push({ w: it.w, k: it.k, ti: it.ti, again: true });
  c.streak = 0; var wl = talk('wrong'); c.coach = named(wl, me());
  save(); c.phase = 'wrong'; render(); oops(); say([wl, line(it.w, p.lang)]);
};
ACTS.nextQ = function () { var c = ctx; if (screen !== 'quiz') return; c.i++; c.phase = 'ask'; c.picked = null; if (c.i >= c.items.length) return finishQuiz(c); render(); };
function onKey(e) {
  if (screen === 'quiz' && ctx.phase === 'ask' && /^[1-4]$/.test(e.key)) { var b = document.querySelectorAll('[data-act=pick]')[+e.key - 1]; if (b) ACTS.pick(b); }
  else if (screen === 'quiz' && ctx.phase === 'wrong' && e.key === 'Enter') ACTS.nextQ();
  else if (screen === 'gate') { if (/^[0-9]$/.test(e.key)) PADS.gate(e.key); else if (e.key === 'Backspace') PADS.gate('⌫'); else if (e.key === 'Enter') PADS.gate('✓'); }
}
function finishQuiz(c) {
  var p = me(), acc = c.right / c.n, before = 0, after = 0, t = c.ti >= 0 ? TOPICS[c.ti] : null;
  if (t) { var key = p.lang + ':' + t.id, s = p.st[key] || (p.st[key] = {}); before = topicStars(p, p.lang, t); if (acc > (s[c.mode] || 0)) s[c.mode] = acc; after = topicStars(p, p.lang, t); }
  var missed = c.items.filter(function (x) { return x.again; });
  if (missed.length) setMemo(p, 'Last time, ' + missed.slice(0, 3).map(function (x) { return x.w[p.lang]; }).join(' and ') + (missed.length > 1 ? ' were tricky.' : ' was tricky.'), true); else setMemo(p, 'Last time you knew every word in the round!', false);
  var rk = reflectKind(acc);
  save(); go('qdone', { ti: c.ti, mode: c.mode, right: c.right, n: c.n, star: after > before, rk: rk });
  say(['Round complete!', talk(rk)]); if (after > before) { fanfare(); confetti(24, ['⭐', '🗣️', '✨', '🎉']); } else ding();
}
VIEWS.qdone = function (c) {
  var p = me(), t = c.ti >= 0 ? TOPICS[c.ti] : null, nxt = MODES.filter(function (m) { return t && (((p.st[p.lang + ':' + t.id] || {})[m[0]] || 0) < 0.8); })[0];
  return bar('Round done', 'home') + (c.rk ? teacher('<p>' + esc(named(TALK[c.rk][0], p, true)) + '</p>', 'cheer') : '') + '<div class="card center pop"><h2>' + c.right + ' out of ' + c.n + ' right first time</h2>' +
    (t ? '<p>' + t.icon + ' ' + esc(t.title) + ': ' + stars(topicStars(p, p.lang, t)) + '</p>' : '') + (c.star ? '<p><b>You won a star!</b></p>' : (c.right / c.n < 0.8 ? '<p class="small">Score 80% to win this game\'s star. Learning the words first helps.</p>' : '')) + '</div>' +
    '<div class="grid2">' + (t ? '<button class="yel" data-act="quizAgain" data-m="' + c.mode + '">🔁 Again</button>' + (nxt ? '<button class="prim" data-act="quizAgain" data-m="' + nxt[0] + '">' + nxt[1] + ' ' + nxt[2] + '</button>' : '<button class="prim" data-act="matchGame">🧩 Match pairs</button>') : '<button class="yel" data-act="trickyRound">🔁 Again</button><button data-go="home">🏠 Menu</button>') + '</div>' +
    '<p><button class="wide" data-go="home">🏠 Topics</button></p>';
};
ACTS.quizAgain = function (t) { ctx.ti = ctx.ti; ACTS.quiz(t); };

/* ---------- match pairs ---------- */
ACTS.matchGame = function () { var ti = ctx.ti, ws = shuffle(TOPICS[ti].words).slice(0, 10); go('match', { ti: ti, sets: [ws.slice(0, 5), ws.slice(5, 10)].filter(function (x) { return x.length; }), si: 0, sel: null, doneW: [], miss: 0, first: true }); };
VIEWS.match = function (c) {
  var p = me(), lg = p.lang, ws = c.sets[c.si], t = TOPICS[c.ti];
  if (!c.order) c.order = { L: shuffle(ws), R: shuffle(ws) };
  var item = function (w, side) { var d = c.doneW.indexOf(w) >= 0, s = c.sel && c.sel.side === side && c.sel.w === w; return '<button class="mitem' + (d ? ' done' : '') + (s ? ' on' : '') + '" data-act="mpick" data-side="' + side + '" data-i="' + ws.indexOf(w) + '"' + (d ? ' disabled' : '') + '>' + (side === 'L' ? picHtml(w) : wordHtml(w, lg)) + '</button>'; };
  return bar('🧩 ' + esc(t.title), 'topic', '', { ti: c.ti }) + '<p class="center small mut">Tap a picture, then its word. Set ' + (c.si + 1) + ' of ' + c.sets.length + '.</p>' +
    '<div class="mcols"><div>' + c.order.L.map(function (w) { return item(w, 'L'); }).join('') + '</div><div>' + c.order.R.map(function (w) { return item(w, 'R'); }).join('') + '</div></div>';
};
AFTER.match = function (c) { if (c.first) { c.first = false; say(PROMPT.match); } };
ACTS.mpick = function (t) {
  var c = ctx, p = me(), ws = c.sets[c.si], w = ws[+t.getAttribute('data-i')], side = t.getAttribute('data-side');
  if (side === 'R') say(line(w, p.lang));
  if (!c.sel || c.sel.side === side) { c.sel = { side: side, w: w }; pop(); render(); return; }
  if (c.sel.w === w) { c.doneW.push(w); c.sel = null; ding(); if (side === 'L') say(line(w, p.lang)); render();
    if (ws.every(function (x) { return c.doneW.indexOf(x) >= 0; })) setTimeout(function () { if (screen !== 'match' || ctx !== c) return; if (c.si + 1 < c.sets.length) { c.si++; c.order = null; c.doneW = []; render(); } else finishMatch(c); }, 900);
    return; }
  c.miss++; c.sel = null; oops(); render(); var el = document.querySelector('.mcols'); if (el) el.classList.add('shake');
};
function finishMatch(c) {
  var p = me(), t = TOPICS[c.ti], key = p.lang + ':' + t.id, s = p.st[key] || (p.st[key] = {}); s.match = 1; save();
  go('qdone', { ti: c.ti, mode: 'match', right: Math.max(0, 10 - c.miss), n: 10, star: false, rk: c.miss <= 1 ? 'endGreat' : 'endGood' }); fanfare(); confetti(18, ['🧩', '✨', '⭐']); say(talk(c.miss <= 1 ? 'endGreat' : 'endGood'));
}

/* ---------- grown-ups ---------- */
function grownExtra() {
  return '<div class="card"><h3>How it works</h3><p class="small">Each topic starts with word cards to tap and hear. Then three games practise the same words: listen and tap the picture, read and tap the picture, and picture to word, plus a matching game. A game\'s star needs 80%. Missed words come back at the end of the round and go into "My tricky words" until they are right first time.</p>' +
    '<p class="small mut">Words are read by free voices: Kokoro (Apache 2.0) for Spanish, French, Portuguese and Mandarin, and Mimic 3 af_ZA (CC BY-SA 4.0) for Afrikaans, the same voices as Curiosity Cove Learning. Mandarin shows characters with pinyin. Portuguese uses European words (the voice is Brazilian).</p></div>';
}

if (TEST) window.__g = { ctx: function () { return ctx; }, DB: DB, TOPICS: TOPICS, VOX_EXT: VOX_EXT };
render();
