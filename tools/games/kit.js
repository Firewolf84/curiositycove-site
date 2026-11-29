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
}
function bar(title, back, extra) {
  var p = me();
  return '<div class="bar">' + (back ? '<button data-go="' + back + '" aria-label="Back">◀</button>' : '<a class="btn" href="../../" aria-label="Curiosity Cove home">🏠</a>') +
    '<h2>' + title + '</h2>' + (extra || '') +
    '<button data-act="sound" aria-label="Sound on or off">' + (DB.sound ? '🔊' : '🔇') + '</button>' +
    (p && !back ? '<button data-go="players" aria-label="Change player">' + p.av + '</button>' : '') + '</div>';
}
function foot() { return screen === 'home' ? '<div class="foot">Curiosity Cove · free, no ads, no sign-up · progress is saved on this device only · <a href="../privacy.html">privacy</a></div>' : ''; }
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
var VOX = {}, voxBufs = {}, voxSrc = null, voxSeq = 0, ttsVoice = null;
function vhash(t) { t = String(t).trim(); var h = 0x811c9dc5; for (var i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return ('0000000' + h.toString(16)).slice(-8); }
function pickVoice() { try { var vs = speechSynthesis.getVoices(), f = function (re, l) { return vs.filter(function (v) { return re.test(v.lang) && (!l || l.test(v.name)); })[0]; }; ttsVoice = f(/en[-_]GB/i, /female|serena|kate|martha|libby|sonia|maisie|stephanie|susan|hazel/i) || f(/en[-_](GB|ZA|IE|AU)/i) || f(/^en/i) || null; } catch (e) {} }
if (window.speechSynthesis) { pickVoice(); try { speechSynthesis.onvoiceschanged = pickVoice; } catch (e) {} }
if (GAME.voice) { try { fetch('voice/index.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : {}; }).then(function (j) { VOX = j || {}; }).catch(function () {}); } catch (e) {} }
function voxLoad(t, cb) {
  var h = vhash(t); if (!VOX[h]) return cb(null);
  var b = voxBufs[h]; if (b && b.buf) return cb(b.buf); if (b) { b.cbs.push(cb); return; }
  b = voxBufs[h] = { buf: null, cbs: [cb] };
  var c = actx(), done = function (x) { b.buf = x; if (!x) delete voxBufs[h]; var l = b.cbs; b.cbs = []; l.forEach(function (f) { f(x); }); };
  if (!c) return done(null);
  fetch('voice/' + h + '.mp3').then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function (a) { c.decodeAudioData(a, function (x) { done(x); }, function () { done(null); }); }).catch(function () { done(null); });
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
function ttsSpeak(t, cb) {
  if (!window.speechSynthesis) return cb && cb();
  try { var u = new SpeechSynthesisUtterance(t), fired = false; if (ttsVoice) u.voice = ttsVoice; u.lang = ttsVoice ? ttsVoice.lang : 'en-GB'; u.rate = 0.9; u.onend = u.onerror = function () { if (!fired) { fired = true; if (cb) cb(); } }; speechSynthesis.speak(u); } catch (e) { if (cb) cb(); }
}

/* ---------- offline ---------- */
if ('serviceWorker' in navigator && location.protocol === 'https:') { try { navigator.serviceWorker.register('sw.js'); } catch (e) {} }
