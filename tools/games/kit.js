/* Curiosity Cove games kit: shared by every game in /games/ (built by tools/build_games.py).
   Plain ES2017 (no optional chaining, no modules) so it runs on older iPads. Each game adds VIEWS, ACTS and newPlayer(). */
var GAME = window.GAME_META || { id: 'game', title: 'Game' };
var VIEWS = {}, ACTS = {}, AFTER = {};
var screen = 'home', ctx = {};
var TEST = /[?&]test=1/.test(location.search);
function $(s, el) { return (el || document).querySelector(s); }
function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function rint(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function stars(n, of) { var s = ''; for (var i = 0; i < (of || 3); i++) s += i < n ? '⭐' : '☆'; return '<span class="stars">' + s + '</span>'; }
function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }

/* ---------- saving (this device only) ---------- */
var KEY = 'cc-game-' + GAME.id + '-v1';
var DB = (function () { try { var d = JSON.parse(localStorage.getItem(KEY) || 'null'); if (d && d.players) return d; } catch (e) {} return { players: [], cur: null, sound: true, voice: true }; })();
function save() { try { localStorage.setItem(KEY, JSON.stringify(DB)); } catch (e) {} }
function me() { for (var i = 0; i < DB.players.length; i++) if (DB.players[i].id === DB.cur) return DB.players[i]; return null; }
var AVATARS = ['🐬', '🐢', '🦀', '🐙', '🐠', '🦈', '🐳', '🐧', '🦩', '🦁', '🐘', '🦒', '🦓', '🐒', '🦉', '🐞', '🦋', '🐝'];
function addPlayer(name, av) {
  var p = typeof newPlayer === 'function' ? newPlayer() : {};
  p.id = 'p' + Date.now().toString(36) + rint(100, 999); p.name = name; p.av = av; p.made = today();
  DB.players.push(p); DB.cur = p.id; save(); return p;
}

/* ---------- screens ---------- */
function go(s, c) { hush(); screen = s; ctx = c || {}; render(); try { window.scrollTo(0, 0); } catch (e) {} }
function render() {
  if (!me() && ['players', 'addPlayer', 'gate', 'grown', 'about'].indexOf(screen) < 0) screen = DB.players.length ? 'players' : 'addPlayer';
  var v = VIEWS[screen] || VIEWS.home;
  document.getElementById('app').innerHTML = v(ctx) + foot();
  if (AFTER[screen]) AFTER[screen](ctx);
  var tc = document.querySelector('.teacher.coach.pop'); /* make sure Miss Emma's help is on screen */
  if (tc) { try { var r = tc.getBoundingClientRect(); if (r.bottom > window.innerHeight || r.top < 0) tc.scrollIntoView(false); } catch (e) {} }
}
function bar(title, back, extra, backCtx) {
  var p = me();
  return '<div class="bar">' + (back ? '<button data-go="' + back + '"' + (backCtx ? ' data-ctx=\'' + esc(JSON.stringify(backCtx)) + '\'' : '') + ' aria-label="Back">◀</button>' : '<a class="btn" href="../../" aria-label="Curiosity Cove home">🏠</a>') +
    '<h2>' + title + '</h2>' + (extra || '') +
    '<button data-act="sound" aria-label="Sound on or off">' + (DB.sound ? '🔊' : '🔇') + '</button>' +
    (p && !back ? '<button data-go="players" aria-label="Change player">' + p.av + '</button>' : '') + '</div>';
}
function foot() { return screen === 'home' ? '<div class="foot"><a href="../../" aria-label="Curiosity Cove home"><img class="ccbrand" src="../../brand/wordmark.webp" alt="Curiosity Cove" width="640" height="192"></a>Free, no ads, no sign-up · progress is saved on this device only · <a href="../privacy.html">privacy</a></div>' : ''; }
var toastT = 0;
function toast(msg, ms) { var t = $('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); } t.textContent = msg; t.style.display = 'block'; clearTimeout(toastT); toastT = setTimeout(function () { t.style.display = 'none'; }, ms || 2200); }
function confetti(n, chars) {
  chars = chars || ['🎉', '⭐', '✨', '🐚', '🎊'];
  for (var i = 0; i < (n || 26); i++) { var s = document.createElement('div'); s.className = 'confetti'; s.textContent = pick(chars); s.style.left = (Math.random() * 96) + 'vw'; s.style.animationDuration = (1.6 + Math.random() * 1.6) + 's'; s.style.animationDelay = (Math.random() * 0.5) + 's'; document.body.appendChild(s); setTimeout((function (el) { return function () { if (el.parentNode) el.parentNode.removeChild(el); }; })(s), 4200); }
}

document.addEventListener('click', function (e) {
  var t = e.target.closest ? e.target.closest('[data-act],[data-go]') : null;
  if (!t || t.disabled) return;
  if (t.getAttribute('data-go')) { pop(); go(t.getAttribute('data-go'), JSON.parse(t.getAttribute('data-ctx') || '{}')); return; }
  var a = t.getAttribute('data-act');
  if (ACTS[a]) { e.preventDefault(); ACTS[a](t, e); }
});
document.addEventListener('keydown', function (e) { if (typeof onKey === 'function' && !e.metaKey && !e.ctrlKey && !e.altKey) onKey(e); });

/* ---------- players ---------- */
VIEWS.players = function () {
  return bar("Who's playing?", DB.cur && me() ? 'home' : '') + '<div class="card players">' +
    DB.players.map(function (p) { return '<button data-act="pickPlayer" data-id="' + p.id + '"><span class="ic">' + p.av + '</span>' + esc(p.name) + '</button>'; }).join('') +
    '<button class="yel" data-go="addPlayer"><span class="ic">➕</span>Add a player</button></div>';
};
ACTS.pickPlayer = function (t) { DB.cur = t.getAttribute('data-id'); save(); go('home'); };
VIEWS.addPlayer = function (c) {
  var av = c.av || AVATARS[DB.players.length % AVATARS.length];
  return bar('New player', DB.players.length ? 'players' : '') + '<div class="card"><h3>What\'s your name?</h3><p><input type="text" id="pname" maxlength="16" autocomplete="off" placeholder="Name" value="' + esc(c.name || '') + '"></p>' +
    '<h3 style="margin-top:14px">Pick an animal</h3><div class="av" style="margin-top:8px">' + AVATARS.map(function (a) { return '<button data-act="pickAv" data-av="' + a + '"' + (a === av ? ' class="on"' : '') + '>' + a + '</button>'; }).join('') + '</div>' +
    '<p style="margin-top:16px"><button class="prim wide" data-act="makePlayer" data-av="' + av + '">Let\'s play ' + av + '</button></p></div>';
};
ACTS.pickAv = function (t) { var n = $('#pname'); go('addPlayer', { av: t.getAttribute('data-av'), name: n ? n.value : '' }); };
ACTS.makePlayer = function (t) { var n = ($('#pname') || {}).value || ''; n = n.trim() || ('Player ' + (DB.players.length + 1)); addPlayer(n, t.getAttribute('data-av')); fanfare(); go('home'); };

/* ---------- grown-ups check ---------- */
VIEWS.gate = function (c) {
  if (!c.a) { c.a = rint(6, 9); c.b = rint(6, 9); c.v = ''; }
  return bar('Grown-ups', c.back || 'home') + '<div class="card center"><p>For grown-ups: what is</p><div class="big" style="font-size:46px">' + c.a + ' × ' + c.b + '</div>' +
    '<div class="big" id="gateV" style="font-size:40px;min-height:52px;border-bottom:3px solid var(--ink);margin:8px auto;max-width:160px">' + (c.v || '') + '</div>' + padHtml('gate') + '</div>';
};
function padHtml(tag) {
  var k = [1, 2, 3, 4, 5, 6, 7, 8, 9, '⌫', 0, '✓'];
  return '<div class="pad">' + k.map(function (x) { return '<button data-act="key" data-pad="' + tag + '" data-k="' + x + '"' + (x === '✓' ? ' class="ok" aria-label="Check"' : x === '⌫' ? ' class="del" aria-label="Delete"' : '') + '>' + x + '</button>'; }).join('') + '</div>';
}
var PADS = {};
ACTS.key = function (t) { var f = PADS[t.getAttribute('data-pad')]; if (f) f(t.getAttribute('data-k')); };
PADS.gate = function (k) {
  var c = ctx; if (k === '⌫') c.v = (c.v || '').slice(0, -1); else if (k === '✓') { if (+c.v === c.a * c.b) { var to = c.to || 'grown'; go(to, c.toCtx || {}); return; } c.v = ''; oops(); toast('Not quite. Ask a grown-up to help.'); } else if ((c.v || '').length < 3) c.v = (c.v || '') + k;
  var el = $('#gateV'); if (el) el.textContent = c.v || '';
};
VIEWS.grown = function () {
  var p = me();
  return bar('Grown-ups', 'home') + (typeof grownExtra === 'function' ? grownExtra() : '') +
    '<div class="card"><h3>Players</h3>' + DB.players.map(function (q) { return '<div class="row" style="margin:8px 0"><div style="flex:3">' + q.av + ' ' + esc(q.name) + '</div><button data-act="renamePlayer" data-id="' + q.id + '" style="flex:0 0 auto">Rename</button><button data-act="delPlayer" data-id="' + q.id + '" style="flex:0 0 auto">Remove</button></div>'; }).join('') +
    '<p class="small mut">Removing a player deletes their progress in this game on this device.</p></div>' +
    '<div class="card"><h3>Sound and voice</h3><div class="row" style="margin-top:8px"><button data-act="sound">' + (DB.sound ? '🔊 Sounds on' : '🔇 Sounds off') + '</button>' + (GAME.voice ? '<button data-act="voice">' + (DB.voice ? '🗣️ Voice on' : '🤐 Voice off') + '</button>' : '') + '</div>' +
    (GAME.voice ? '<p class="small mut">Recorded with Kokoro, a free open-source voice (Apache 2.0). Where a line has no recording, the device\'s own voice reads it.</p>' : '') + '</div>' +
    (p ? '<div class="card"><h3>Start again</h3><p class="small">Clear ' + esc(p.name) + '\'s progress in this game.</p><button data-act="resetMe">Clear progress</button></div>' : '');
};
ACTS.renamePlayer = function (t) { var q = DB.players.filter(function (x) { return x.id === t.getAttribute('data-id'); })[0]; if (!q) return; var n = prompt('New name', q.name); if (n && n.trim()) { q.name = n.trim().slice(0, 16); save(); render(); } };
ACTS.delPlayer = function (t) { var q = DB.players.filter(function (x) { return x.id === t.getAttribute('data-id'); })[0]; if (!q || !confirm('Remove ' + q.name + ' and their progress in this game?')) return; DB.players = DB.players.filter(function (x) { return x !== q; }); if (DB.cur === q.id) DB.cur = DB.players.length ? DB.players[0].id : null; save(); render(); };
ACTS.resetMe = function () { var p = me(); if (!p || !confirm('Clear ' + p.name + '\'s progress in this game?')) return; var fresh = typeof newPlayer === 'function' ? newPlayer() : {}; for (var k in fresh) p[k] = fresh[k]; save(); toast('Progress cleared'); go('home'); };
ACTS.sound = function () { DB.sound = !DB.sound; save(); render(); if (DB.sound) ding(); };
ACTS.voice = function () { DB.voice = !DB.voice; save(); if (!DB.voice) hush(); render(); };

/* ---------- sounds (tiny synth, no files) ---------- */
var AC = null;
function actx() { try { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; } catch (e) { return null; } }
function tone(f, d, type, vol, when) {
  if (!DB.sound) return; var c = actx(); if (!c) return;
  try { var t = c.currentTime + (when || 0), o = c.createOscillator(), g = c.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.2, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + d + 0.03); } catch (e) {}
}
function ding() { tone(880, 0.12, 'triangle', 0.22); tone(1320, 0.2, 'triangle', 0.18, 0.08); }
function oops() { tone(240, 0.16, 'square', 0.06); tone(190, 0.24, 'square', 0.055, 0.1); }
function pop() { tone(620, 0.05, 'sine', 0.12); }
function fanfare() { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, 0.24, 'triangle', 0.2, i * 0.12); }); }
function splash() { for (var i = 0; i < 6; i++) tone(300 + Math.random() * 900, 0.08, 'sine', 0.06, i * 0.03); }
function unlock() { var c = actx(); if (!c) return; try { var b = c.createBuffer(1, 1, 22050), s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(0); } catch (e) {} }
document.addEventListener('touchend', unlock, true); document.addEventListener('click', unlock, true);

/* ---------- voice: recorded lines (voice/<hash>.mp3), else the device voice ---------- */
var VOX = {}, VOX_EXT = {}, TVOX = {}, voxBufs = {}, voxSrc = null, voxSeq = 0, ttsVoice = null; /* VOX_EXT: line hash → recording in ../../learn/voice; TVOX: Miss Emma's shared lines in ../teacher/voice */
function vhash(t) { t = String(t).trim(); var h = 0x811c9dc5; for (var i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return ('0000000' + h.toString(16)).slice(-8); }
function pickVoice() { try { var vs = speechSynthesis.getVoices(), f = function (re, l) { return vs.filter(function (v) { return re.test(v.lang) && (!l || l.test(v.name)); })[0]; }; ttsVoice = f(/en[-_]GB/i, /female|serena|kate|martha|libby|sonia|maisie|stephanie|susan|hazel/i) || f(/en[-_](GB|ZA|IE|AU)/i) || f(/^en/i) || null; } catch (e) {} }
if (window.speechSynthesis) { pickVoice(); try { speechSynthesis.onvoiceschanged = pickVoice; } catch (e) {} }
if (GAME.voice) { try { fetch('voice/index.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : {}; }).then(function (j) { VOX = j || {}; }).catch(function () {}); fetch('../teacher/voice/index.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : {}; }).then(function (j) { TVOX = j || {}; }).catch(function () {}); } catch (e) {} }
function voxLoad(t, cb) {
  var h = vhash(t), ext = VOX_EXT[h], tv = !VOX[h] && !ext && TVOX[h]; if (!VOX[h] && !ext && !tv) return cb(null);
  var b = voxBufs[h]; if (b && b.buf) return cb(b.buf); if (b) { b.cbs.push(cb); return; }
  b = voxBufs[h] = { buf: null, cbs: [cb] };
  var c = actx(), done = function (x) { b.buf = x; if (!x) delete voxBufs[h]; var l = b.cbs; b.cbs = []; l.forEach(function (f) { f(x); }); };
  if (!c) return done(null);
  fetch(ext ? '../../learn/voice/' + ext + '.mp3' : tv ? '../teacher/voice/' + h + '.mp3' : 'voice/' + h + '.mp3').then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function (a) { c.decodeAudioData(a, function (x) { done(x); }, function () { done(null); }); }).catch(function () { done(null); });
}
function hush() { voxSeq++; try { if (voxSrc) voxSrc.stop(); } catch (e) {} voxSrc = null; if (window.speechSynthesis) try { speechSynthesis.cancel(); } catch (e) {} }
function say(parts, done) {
  if (!DB.voice || !GAME.voice) { if (done) done(); return; }
  hush(); var seq = ++voxSeq, list = [].concat(parts).filter(Boolean), i = 0;
  (function next() {
    if (seq !== voxSeq) return; if (i >= list.length) { if (done) done(); return; }
    var t = list[i++];
    voxLoad(t, function (buf) { if (seq !== voxSeq) return; if (buf) playBuf(buf, next); else ttsSpeak(t, next); });
  })();
}
function playBuf(buf, cb) { var c = actx(); if (!c) return cb(); try { var s = c.createBufferSource(); s.buffer = buf; s.connect(c.destination); s.onended = function () { if (voxSrc === s) voxSrc = null; setTimeout(cb, 220); }; voxSrc = s; s.start(0); } catch (e) { cb(); } }
/* a device voice only reads its own language: best variety first (zh-CN before zh-TW, never Cantonese), joke voices last */
var VPREF = { af: ['af-za', 'af'], es: ['es-es', 'es-mx', 'es-us', 'es'], fr: ['fr-fr', 'fr-ca', 'fr-be', 'fr'], pt: ['pt-pt', 'pt-br', 'pt'], zh: ['zh-cn', 'cmn-cn', 'cmn-hans-cn', 'zh-sg', 'zh-tw', 'zh', 'cmn'] };
var VJOKE = /^(albert|bad news|bahh|bells|boing|bubbles|cellos|deranged|good news|hysterical|jester|junior|organ|pipe organ|ralph|superstar|trinoids|whisper|wobble|zarvox|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley|fred|kathy)\b/i;
function langVoice(code) {
  try { var vs = speechSynthesis.getVoices(), prefs = VPREF[code] || [code];
    for (var i = 0; i < prefs.length; i++) { var p = prefs[i], c = vs.filter(function (x) { var l = String(x.lang || '').replace(/_/g, '-').toLowerCase(); return (l === p || l.indexOf(p + '-') === 0) && !(code === 'zh' && /hk|yue|-mo\b/.test(l)); });
      if (c.length) { c.sort(function (a, b) { return (VJOKE.test(a.name) ? 1 : 0) - (VJOKE.test(b.name) ? 1 : 0); }); return c[0]; } }
  } catch (e) {}
  return null;
}
function ttsSpeak(t, cb) {
  if (!window.speechSynthesis) return cb && cb();
  var m = /^(af|es|fr|pt|zh):(.*)$/.exec(t), v = ttsVoice, lang = v ? v.lang : 'en-GB';
  if (m) { /* a word in another language: only a voice for that language may read it */
    t = m[2]; v = langVoice(m[1]);
    if (!v) return cb && cb(); lang = v.lang;
  }
  try { var u = new SpeechSynthesisUtterance(t), fired = false; if (v) u.voice = v; u.lang = lang; u.rate = 0.9; u.onend = u.onerror = function () { if (!fired) { fired = true; if (cb) cb(); } }; speechSynthesis.speak(u); } catch (e) { if (cb) cb(); }
}

/* ---------- Miss Emma, the teacher ---------- */
var TALK = TEACH.talk, greeted = false;
function talk(kind) { var a = TALK[kind] || []; return a.length ? pick(a) : ''; }
function named(line, p, always) { /* "Well done!" → "Well done, Zoe!" now and then */
  if (!p || !line || (!always && Math.random() < 0.6)) return line;
  var m = /^(.*?)([.!?])$/.exec(line); return m && line.length < 40 ? m[1] + ', ' + p.name + m[2] : line;
}
function stripTags(h) { return String(h).replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#39;/g, "'").replace(/&quot;/g, '"'); }
function teacher(html, cls) { return '<div class="teacher' + (cls ? ' ' + cls : '') + '"><span class="tface" aria-hidden="true">' + TEACH.face + '</span><div class="tsay"><span class="tname">' + TEACH.name + '</span>' + html + '</div></div>'; }
/* praise for a right answer: c.streak (after this answer), fixed = right after a mistake, ms = time taken */
function praise(c, fixed, ms) {
  var kind = fixed ? 'fixed' : c.streak === 10 ? 'streak10' : c.streak === 5 ? 'streak5' : c.streak === 3 ? 'streak3' : (ms && ms < 2500 && Math.random() < 0.3) ? 'fast' : (ms && ms > 9000) ? 'slowRight' : 'right';
  var line = talk(kind); return { kind: kind, line: line, text: named(line, me()), big: kind !== 'right' && kind !== 'fast' };
}
function reflectKind(acc) { return acc >= 0.9 ? 'endGreat' : acc >= 0.7 ? 'endGood' : 'endTry'; }
/* the greeting on a game's home screen; memo = what this child found tricky last time */
function greeting(p, extra) {
  var first = !p.met, line = first ? talk('hello') : talk('welcome'), memo = p.memo && p.memo.text;
  var html = '<p>' + esc(first ? line.replace("Hello!", 'Hello, ' + p.name + '!') : named(line, p, true)) + '</p>' + (memo && !first ? '<p>' + esc(memo) + '</p>' : '') + (extra || '');
  if (!greeted) { greeted = true; setTimeout(function () { if (screen === 'home') say(memo && !first && p.memo.tricky ? [line, talk('trickyFirst')] : [line]); }, 300); }
  if (first) { p.met = today(); save(); }
  return teacher(html, 'hello');
}
function setMemo(p, text, tricky) { p.memo = { text: text, tricky: !!tricky, when: today() }; }
/* a short lesson: Miss Emma explains one step at a time (each step's text is a recorded line) */
function startLesson(o) { go('lesson', { title: o.title, steps: o.steps, i: 0, onDone: o.onDone, doneLabel: o.doneLabel || "Let's start ▶", back: o.back || 'home', backCtx: o.backCtx }); }
VIEWS.lesson = function (c) {
  var st = c.steps[c.i], last = c.i >= c.steps.length - 1;
  return bar(c.title, c.back, '', c.backCtx) + '<div class="row" style="margin:2px 0 4px"><div class="prog" style="flex:5"><i style="width:' + Math.round(100 * (c.i + 1) / c.steps.length) + '%"></i></div><div class="small mut" style="flex:0 0 auto">' + (c.i + 1) + ' of ' + c.steps.length + '</div></div>' +
    teacher('<p>' + esc(st[0]) + '</p><button class="ghost" data-act="lessonSay" aria-label="Say it again" style="min-height:36px;padding:0">🔊 Again</button>', 'lessonstep pop') + (st[1] ? '<div class="card flat center">' + st[1] + '</div>' : '') +
    '<div class="grid2" style="margin-top:12px"><button data-act="lessonPrev"' + (c.i ? '' : ' disabled') + '>◀ Back</button><button class="prim" data-act="lessonNext">' + (last ? c.doneLabel : 'Next ▶') + '</button></div>';
};
AFTER.lesson = function (c) { say(c.steps[c.i][0]); };
ACTS.lessonNext = function () { var c = ctx; if (c.i < c.steps.length - 1) { c.i++; render(); } else if (c.onDone) c.onDone(); };
ACTS.lessonPrev = function () { var c = ctx; if (c.i > 0) { c.i--; render(); } };
ACTS.lessonSay = function () { say(ctx.steps[ctx.i][0]); };

/* ---------- offline ---------- */
if ('serviceWorker' in navigator && location.protocol === 'https:') { try { navigator.serviceWorker.register('sw.js'); } catch (e) {} }

/* Fluent Emoji pictures, the same on every device */
/* Curiosity Cove: show Fluent Emoji (Microsoft, MIT) instead of each device's own emoji, so pictures look the same on
   iPads, Android, Windows and Chromebooks. Text emoji in the page become <img class="fe">; an emoji that is the whole
   content of an SVG <text> becomes an SVG <image>. Anything without a Fluent file (or that fails to load) stays as text.
   Usage: ccFluent(baseUrl, rootElement) once; it watches the root for changes. */
function ccFluent(base, root) {
  var NAMES = null, RE = /(?:\p{Regional_Indicator}{2}|[#*0-9]️?⃣|\p{Extended_Pictographic}(?:️|\p{Emoji_Modifier})?(?:‍\p{Extended_Pictographic}(?:️|\p{Emoji_Modifier})?)*)/gu;
  var SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, INPUT: 1, OPTION: 1, SELECT: 1, TITLE: 1, CODE: 1 };
  function file(s) {
    var k = [], i, c; for (i = 0; i < s.length; i++) { c = s.codePointAt(i); if (c > 0xffff) i++; k.push(c.toString(16).padStart(4, '0')); }
    var full = k.join('-'), nf = k.filter(function (x) { return x !== 'fe0f'; }).join('-');
    return NAMES[full] ? full : NAMES[nf] ? nf : NAMES[nf + '-fe0f'] ? nf + '-fe0f' : null;
  }
  function fallback(img) { img.onerror = null; var t = document.createTextNode(img.alt); if (img.parentNode) img.parentNode.replaceChild(t, img); }
  function doText(node) {
    var t = node.nodeValue; RE.lastIndex = 0; if (!RE.test(t)) return;
    var frag = document.createDocumentFragment(), last = 0, m, any = false; RE.lastIndex = 0;
    while ((m = RE.exec(t))) {
      var f = file(m[0]); if (!f) continue;
      if (m.index > last) frag.appendChild(document.createTextNode(t.slice(last, m.index)));
      var img = document.createElement('img'); img.className = 'fe'; img.alt = m[0]; img.draggable = false; img.setAttribute('aria-label', m[0]);
      img.onerror = function () { fallback(this); }; img.src = base + f + '.svg'; frag.appendChild(img); last = m.index + m[0].length; any = true;
    }
    if (!any) return; if (last < t.length) frag.appendChild(document.createTextNode(t.slice(last)));
    node.parentNode.replaceChild(frag, node);
  }
  function doSvgText(el) {
    var s = (el.textContent || '').trim(); if (!s || el.children.length) return; RE.lastIndex = 0; var m = RE.exec(s); if (!m || m[0] !== s) return;
    var f = file(s); if (!f) return;
    var cs = window.getComputedStyle(el), fs = parseFloat(el.getAttribute('font-size')) || parseFloat(cs.fontSize) || 16;
    var x = parseFloat(el.getAttribute('x')) || 0, y = parseFloat(el.getAttribute('y')) || 0, an = el.getAttribute('text-anchor') || cs.textAnchor || 'start';
    var w = fs * 1.1, X = an === 'middle' ? x - w / 2 : an === 'end' ? x - w : x, db = el.getAttribute('dominant-baseline') || '';
    var Y = /middle|central/.test(db) ? y - w / 2 : y - w * 0.86;
    var im = document.createElementNS('http://www.w3.org/2000/svg', 'image');
    im.setAttribute('href', base + f + '.svg'); im.setAttribute('x', X); im.setAttribute('y', Y); im.setAttribute('width', w); im.setAttribute('height', w);
    if (el.getAttribute('transform')) im.setAttribute('transform', el.getAttribute('transform'));
    if (el.getAttribute('opacity')) im.setAttribute('opacity', el.getAttribute('opacity'));
    im.setAttribute('class', 'fe-svg'); el.parentNode.replaceChild(im, el);
  }
  function scan(r) {
    if (!NAMES || !r) return;
    var texts = r.querySelectorAll ? r.querySelectorAll('svg text') : []; for (var i = 0; i < texts.length; i++) doSvgText(texts[i]);
    var w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { var p = n.parentNode; while (p && p !== r) { if (SKIP[p.nodeName] || p.namespaceURI === 'http://www.w3.org/2000/svg' || (p.isContentEditable)) return NodeFilter.FILTER_REJECT; p = p.parentNode; } return /[←-⯿〰〽㊗㊙\ud83c-\ud83e#*0-9]/.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT; } });
    var list = [], n; while ((n = w.nextNode())) list.push(n); list.forEach(doText);
  }
  var busy = false, obs = new MutationObserver(function () { if (busy) return; busy = true; requestAnimationFrame(function () { obs.disconnect(); try { scan(root); } catch (e) {} busy = false; obs.observe(root, { childList: true, subtree: true, characterData: true }); }); });
  try {
    fetch(base + 'index.json').then(function (r) { return r.json(); }).then(function (a) { NAMES = {}; a.forEach(function (x) { NAMES[x] = 1; }); scan(root); obs.observe(root, { childList: true, subtree: true, characterData: true }); }).catch(function () {});
  } catch (e) {}
}
try { ccFluent('../../fluent/', document.getElementById('app')); } catch (e) {}
