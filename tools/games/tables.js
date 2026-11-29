/* ---------- Times Table Tide ---------- */
var SPEEDS = { calm: 10, normal: 7, fast: 5 };
function newPlayer() { return { f: {}, sel: { tabs: [2, 5, 10], op: 'm', n: 20 }, max: 12, speed: 'normal', st: { right: 0, done: 0, rounds: 0, div: 0, streak: 0, bestShells: 0 }, badges: {} }; }
function fkey(op, x, y) { return op === 'm' ? 'm' + Math.min(x, y) + 'x' + Math.max(x, y) : 'd' + x + 'x' + y; } /* d: x ÷ y written as (answer)x(divisor) */
function qkey(q) { return q.op === 'm' ? fkey('m', q.x, q.y) : fkey('d', q.x / q.y, q.y); }
function level(rec) { /* 0 not tried, 1 tricky, 2 getting there, 3 known */
  if (!rec || !rec.n) return 0; var r = rec.r || '', l3 = r.slice(-3), wrong = (l3.match(/0/g) || []).length;
  if (l3 === '111' && (rec.t || 99999) < 5000) return 3; if (r.slice(-1) === '0' || wrong >= 2) return 1; return 2;
}
function record(p, q, ok, ms) {
  var k = qkey(q), rec = p.f[k] || (p.f[k] = { n: 0, c: 0, r: '', t: 0 });
  rec.n++; if (ok) { rec.c++; rec.t = rec.t ? Math.round(rec.t * 0.6 + ms * 0.4) : ms; } rec.r = (rec.r + (ok ? '1' : '0')).slice(-6);
}
function factsFor(sel, max) {
  var out = [], seen = {};
  sel.tabs.forEach(function (t) {
    for (var b = 1; b <= max; b++) {
      if (sel.op !== 'd') { var k = fkey('m', t, b); if (!seen[k]) { seen[k] = 1; out.push({ op: 'm', x: t, y: b }); } }
      if (sel.op !== 'm') { var k2 = fkey('d', b, t); if (!seen[k2]) { seen[k2] = 1; out.push({ op: 'd', x: b * t, y: t }); } }
    }
  });
  return out;
}
function trickyFacts(p) { /* facts missed recently and not yet known */
  var out = [];
  Object.keys(p.f).forEach(function (k) {
    var rec = p.f[k], lv = level(rec); if (lv === 0 || lv === 3 || (rec.r || '').slice(-3).indexOf('0') < 0) return;
    var m = /^([md])(\d+)x(\d+)$/.exec(k); if (!m) return; var a = +m[2], b = +m[3];
    if (a > p.max || b > p.max) return;
    out.push(m[1] === 'm' ? { op: 'm', x: a, y: b, lv: lv } : { op: 'd', x: a * b, y: b, lv: lv });
  });
  out.sort(function (u, v) { return u.lv - v.lv; });
  return out;
}
function buildRound(p, facts, n) {
  var W = [5, 8, 4, 1];
  var pool = facts.map(function (f) { return { f: f, w: W[level(p.f[qkey(f)])] * (0.6 + Math.random() * 0.8) }; }), out = [];
  while (out.length < n && pool.length) {
    var tot = 0; pool.forEach(function (x) { tot += x.w; });
    var r = Math.random() * tot, i = 0; for (; i < pool.length - 1; i++) { r -= pool[i].w; if (r <= 0) break; }
    out.push(pool[i].f); pool.splice(i, 1);
  }
  var guard = 0;
  while (out.length < n && facts.length && guard++ < 500) { var f = pick(facts); if (!out.length || qkey(out[out.length - 1]) !== qkey(f)) out.push(f); }
  return out.map(function (f) { return f.op === 'm' && Math.random() < 0.5 ? { op: 'm', x: f.y, y: f.x } : { op: f.op, x: f.x, y: f.y }; });
}
function ans(q) { return q.op === 'm' ? q.x * q.y : q.x / q.y; }
function qText(q) { return q.op === 'm' ? q.x + ' × ' + q.y : q.x + ' ÷ ' + q.y; }

/* ---------- teaching ---------- */
var EASE = [1, 10, 2, 5, 11, 4, 9, 3, 6, 8, 12, 7], TIPS = DATA.tips;
function fill(t, o) { return t.replace(/\{(\w+)\}/g, function (m, k) { return o[k] !== undefined ? o[k] : m; }); }
function tipText(q) { /* the spoken trick: the same text the build records (tools/build_games.py tip_text) */
  if (q.op === 'd') return fill(TIPS.div, { x: q.x, y: q.y, r: q.x / q.y });
  var a = q.x, b = q.y, t = EASE.indexOf(a) <= EASE.indexOf(b) ? a : b, o = t === a ? b : a, p = a * b;
  var s = fill(TIPS[t === 11 ? (o <= 9 ? '11a' : '11b') : String(t)], { o: o, p: p, o2: o * 2, o4: o * 4, o5: o * 5, o10: o * 10 });
  if (p === 56) s += TIPS.m56;
  return a + ' × ' + b + ' = ' + p + '. ' + s;
}
function tipFor(q) { var t = tipText(q), k = t.indexOf('. '); return q.op === 'd' ? '<b>' + esc(t.slice(0, t.indexOf(','))) + '</b>' + esc(t.slice(t.indexOf(','))) : '<b>' + esc(t.slice(0, k)) + '</b>' + esc(t.slice(k)); }
function dots(a, b) { /* a rows of b dots, in groups of 5 */
  if (a > 12 || b > 12) return '';
  var s = 13, gx = function (i) { return 8 + i * s + Math.floor(i / 5) * 5; }, w = gx(b - 1) + 16, h = 8 + (a - 1) * s + Math.floor((a - 1) / 5) * 5 + 16, c = '';
  for (var r = 0; r < a; r++) for (var i = 0; i < b; i++) c += '<circle cx="' + gx(i) + '" cy="' + (8 + r * s + Math.floor(r / 5) * 5) + '" r="5" fill="' + (r % 2 ? '#2f5bea' : '#4fc3ff') + '"/>';
  return '<div class="center"><svg role="img" aria-label="' + a + ' rows of ' + b + ' dots" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '">' + c + '</svg><div class="small mut">' + a + ' rows of ' + b + '</div></div>';
}

/* ---------- home ---------- */
function knownCount(p) { var n = 0, all = 0; for (var a = 1; a <= p.max; a++) for (var b = a; b <= p.max; b++) { all++; if (level(p.f[fkey('m', a, b)]) === 3) n++; } return [n, all]; }
VIEWS.home = function () {
  var p = me(), k = knownCount(p), tr = trickyFacts(p).length, nb = Object.keys(p.badges).length;
  return bar('Table Tide') +
    '<div class="hero"><h1>🌊 Times Table Tide</h1><p>Learn your tables with Miss Emma, then beat the tide.</p><p class="small">✅ ' + k[0] + ' of ' + k[1] + ' times facts known</p></div>' +
    greeting(p, tr ? '<button class="yel" data-act="tricky" style="min-height:44px;margin-top:4px">🎯 Practise my tricky facts</button>' : '') +
    '<div class="menu">' +
    '<button class="prim" data-act="practise"><span class="ic">▶️</span><span>Practise<small>Choose your tables. No timer, tips when you need them.</small></span></button>' +
    '<button class="sky" data-go="choose" data-ctx=\'{"mode":"race"}\'><span class="ic">🌊</span><span>Tide Race<small>Answer before the tide reaches your sandcastle.</small></span></button>' +
    '<button data-act="tricky"' + (tr ? '' : ' disabled') + '><span class="ic">🎯</span><span>Tricky facts' + (tr ? ' (' + tr + ')' : '') + '<small>' + (tr ? 'Practise the facts you are still learning.' : 'Facts you miss will show up here.') + '</small></span></button>' +
    '<button data-go="map"><span class="ic">🗺️</span><span>Fact map<small>See every fact you know.</small></span></button>' +
    '<button data-go="badges"><span class="ic">🏅</span><span>Badges<small>' + nb + ' of ' + BADGES().length + ' won</small></span></button>' +
    '<button data-go="learn"><span class="ic">💡</span><span>Tricks for every table<small>Quick ways to work out any fact.</small></span></button>' +
    '<button data-go="gate" data-ctx=\'{"to":"grown"}\'><span class="ic">⚙️</span><span>Grown-ups<small>Players, tables up to 10 or 12, speed.</small></span></button></div>';
};

/* ---------- choose ---------- */
VIEWS.choose = function (c) {
  var p = me(), sel = p.sel, max = p.max, nums = [];
  for (var t = 1; t <= max; t++) nums.push(t);
  return bar(c.mode === 'race' ? '🌊 Tide Race' : '▶️ Practise', 'home') +
    '<div class="card"><h3>Which tables?</h3><div class="grid3" style="grid-template-columns:repeat(4,1fr);margin-top:10px">' +
    nums.map(function (t) { return '<button data-act="tab" data-t="' + t + '"' + (sel.tabs.indexOf(t) >= 0 ? ' class="on"' : '') + '>×' + t + '</button>'; }).join('') + '</div>' +
    '<div class="row small" style="margin-top:12px"><button data-act="preset" data-p="2,5,10">2, 5, 10</button><button data-act="preset" data-p="3,4,6">3, 4, 6</button><button data-act="preset" data-p="7,8,9">7, 8, 9</button><button data-act="preset" data-p="all">All</button></div></div>' +
    '<div class="card"><h3>Times or divide?</h3><div class="grid3" style="margin-top:10px">' +
    [['m', '× Times'], ['d', '÷ Divide'], ['b', 'Both']].map(function (o) { return '<button data-act="op" data-op="' + o[0] + '"' + (sel.op === o[0] ? ' class="on"' : '') + '>' + o[1] + '</button>'; }).join('') + '</div>' +
    '<h3 style="margin-top:14px">How many questions?</h3><div class="grid3" style="margin-top:10px">' +
    [10, 20, 30].map(function (n) { return '<button data-act="cnt" data-n="' + n + '"' + (sel.n === n ? ' class="on"' : '') + '>' + n + '</button>'; }).join('') + '</div></div>' +
    '<button class="prim wide" data-act="start" data-mode="' + (c.mode || 'practice') + '"' + (sel.tabs.length ? '' : ' disabled') + '>' + (c.mode === 'race' ? '🌊 Start the race' : '▶️ Start') + '</button>' +
    (c.mode === 'race' ? '<p class="small mut center">Each question gives you ' + SPEEDS[p.speed] + ' seconds before the tide arrives. A grown-up can change the speed.</p>' : '');
};
ACTS.practise = function () { var p = me(); if (p.lessonDone) return go('choose', { mode: 'practice' }); startLesson({ title: '💡 How we learn tables', steps: DATA.lesson.map(function (l) { return [l, '']; }), onDone: function () { p.lessonDone = today(); save(); go('choose', { mode: 'practice' }); }, doneLabel: 'Choose my tables ▶' }); };
ACTS.tab = function (t) { var p = me(), n = +t.getAttribute('data-t'), i = p.sel.tabs.indexOf(n); if (i >= 0) p.sel.tabs.splice(i, 1); else p.sel.tabs.push(n); p.sel.tabs.sort(function (a, b) { return a - b; }); save(); pop(); render(); };
ACTS.preset = function (t) { var p = me(), v = t.getAttribute('data-p'), all = []; for (var i = 1; i <= p.max; i++) all.push(i); p.sel.tabs = v === 'all' ? all : v.split(',').map(Number).filter(function (x) { return x <= p.max; }); save(); pop(); render(); };
ACTS.op = function (t) { me().sel.op = t.getAttribute('data-op'); save(); pop(); render(); };
ACTS.cnt = function (t) { me().sel.n = +t.getAttribute('data-n'); save(); pop(); render(); };
ACTS.start = function (t) { var p = me(); startRound(t.getAttribute('data-mode'), factsFor(p.sel, p.max), p.sel.n); };
ACTS.tricky = function () { var p = me(), tf = trickyFacts(p); if (!tf.length) return; startRound('practice', tf, Math.min(20, Math.max(10, tf.length)), true); };
function startRound(mode, facts, n, tricky) {
  var p = me(); if (!facts.length) return;
  go('play', { mode: mode, tricky: !!tricky, facts: facts, qs: buildRound(p, facts, n), i: 0, v: '', right: 0, total: n, streak: 0, best: 0, shells: 0, quick: 0, miss: [], seen: {}, phase: 'ask' });
}

/* ---------- play ---------- */
VIEWS.play = function (c) {
  var q = c.qs[c.i], race = c.mode === 'race';
  var head = '<div class="row" style="margin:4px 0 6px"><div class="prog" style="flex:5"><i style="width:' + Math.round(100 * c.i / c.qs.length) + '%"></i></div><div style="flex:0 0 auto">🔥 ' + c.streak + '</div>' + (race ? '<div style="flex:0 0 auto">🐚 ' + c.shells + '</div>' : '') + '</div>';
  var card = '<div class="card qcard' + (race ? ' race' : '') + '" id="qcard">' + (race ? '<div class="tide" id="tide"></div><div class="castle">🏰</div>' : '') +
    '<div class="qtext big">' + qText(q) + ' =</div><div class="qans big" id="qans">' + (c.phase === 'tip' ? (c.timeout || c.v === '' ? '' : '<s class="bad">' + esc(c.v) + '</s> ') + '<span class="right">' + ans(q) + '</span>' : (c.v || '?')) + '</div></div>';
  var body = c.phase === 'tip' ? teacher('<p>' + esc(c.coach) + '</p><p>' + tipFor(q) + '</p>' + (q.op === 'm' ? dots(q.x, q.y) : '') + '<p class="small mut">' + esc(talk('againEnd').replace('at the end', 'in a moment')) + '</p>', 'coach pop') + '<button class="prim wide" data-act="gotit">Got it ▶</button>'
    : (c.cheer ? teacher('<p>' + esc(c.cheer) + '</p>', 'cheer small pop') : '') + padHtml('ans');
  return bar(race ? '🌊 Tide Race' : (c.tricky ? '🎯 Tricky facts' : '▶️ Practise'), 'home') + head + card + body;
};
AFTER.play = function (c) {
  if (c.phase !== 'ask') return;
  c.t0 = Date.now(); clearTimeout(c.timer);
  if (c.mode === 'race') {
    var T = SPEEDS[me().speed] || 7, el = $('#tide');
    if (el) { el.style.animationDuration = T + 's'; }
    c.timer = setTimeout(function () { if (screen === 'play' && ctx === c && c.phase === 'ask') answer(c, null); }, T * 1000);
  }
};
PADS.ans = function (k) {
  var c = ctx; if (screen !== 'play' || c.phase !== 'ask') return;
  if (k === '⌫') c.v = c.v.slice(0, -1); else if (k === '✓') { if (c.v !== '') answer(c, +c.v); return; } else if (c.v.length < 3) c.v += k;
  var el = $('#qans'); if (el) el.textContent = c.v || '?';
};
function onKey(e) {
  if (screen === 'play' && ctx.phase === 'ask') { if (/^[0-9]$/.test(e.key)) PADS.ans(e.key); else if (e.key === 'Backspace') { e.preventDefault(); PADS.ans('⌫'); } else if (e.key === 'Enter') PADS.ans('✓'); }
  else if (screen === 'play' && ctx.phase === 'tip' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); ACTS.gotit(); }
  else if (screen === 'gate') { if (/^[0-9]$/.test(e.key)) PADS.gate(e.key); else if (e.key === 'Backspace') PADS.gate('⌫'); else if (e.key === 'Enter') PADS.gate('✓'); }
}
function answer(c, v) {
  clearTimeout(c.timer);
  var p = me(), q = c.qs[c.i], ms = Date.now() - c.t0, ok = v === ans(q), k = qkey(q);
  c.seen[k] = (c.seen[k] || 0) + 1;
  record(p, q, ok, ms); p.st.done++;
  if (ok) {
    p.st.right++; if (q.op === 'd') p.st.div++;
    if (!q.again) c.right++;
    c.streak++; c.best = Math.max(c.best, c.streak); p.st.streak = Math.max(p.st.streak, c.streak);
    if (ms < 3000) c.quick++;
    var pr = praise(c, !!q.again, ms); c.cheerNext = pr.big ? pr.text : '';
    if (c.mode === 'race') { var T = (SPEEDS[p.speed] || 7) * 1000; c.shells += 5 + Math.max(0, Math.round(5 * (T - ms) / T)); }
    ding(); save(); if (pr.big) say(pr.line);
    var card = $('#qcard'); if (card) card.classList.add('good');
    if (pr.big) { var cb = document.createElement('div'); cb.innerHTML = teacher('<p>' + esc(pr.text) + '</p>', 'cheer small pop'); var pad = $('.pad'); if (pad && pad.parentNode) pad.parentNode.insertBefore(cb.firstChild, pad); }
    var el = $('#qans'); if (el) el.textContent = String(ans(q)) + ' ✓';
    setTimeout(function () { if (screen === 'play' && ctx === c) next(c); }, 520);
  } else {
    c.streak = 0;
    if (c.miss.indexOf(k) < 0) c.miss.push(k);
    if ((c.seen[k] || 0) < 3) { c.qs.splice(Math.min(c.qs.length, c.i + 4), 0, { op: q.op, x: q.x, y: q.y, again: true }); }
    c.timeout = v === null; var wl = c.timeout ? DATA.sayx[0] : talk('wrong'); c.coach = named(wl, me());
    oops(); save(); c.phase = 'tip'; c.cheer = ''; render(); say([wl, tipText(q)]);
    var card2 = $('#qcard'); if (card2) card2.classList.add('shake');
  }
}
ACTS.gotit = function () { var c = ctx; if (screen !== 'play') return; next(c); };
function next(c) { c.i++; c.v = ''; c.phase = 'ask'; c.timeout = false; c.cheer = c.cheerNext || ''; c.cheerNext = ''; if (c.i >= c.qs.length) return finish(c); render(); }
function finish(c) {
  var p = me(), acc = c.right / c.total, st = acc >= 0.9 ? 3 : acc >= 0.7 ? 2 : 1;
  p.st.rounds++;
  if (c.mode === 'race') p.st.bestShells = Math.max(p.st.bestShells || 0, c.shells);
  var got = checkBadges(p, c, st);
  if (c.miss.length) setMemo(p, 'Last time, ' + c.miss.slice(0, 3).map(keyText).map(function (t) { return t.replace(/ = \d+$/, ''); }).join(' and ') + ' ' + (c.miss.length > 1 ? 'were' : 'was') + ' tricky.', true); else setMemo(p, 'Last time you got every fact right first time!', false);
  save();
  go('done', { mode: c.mode, stars: st, right: c.right, total: c.total, best: c.best, shells: c.shells, miss: c.miss, facts: c.facts, tricky: c.tricky, got: got });
  if (st === 3 || got.length) { fanfare(); confetti(); } else ding();
  var rk = reflectKind(acc); ctx.reflect = rk; say(c.miss.length ? [talk(rk), talk('practise')] : [talk(rk)]);
}
VIEWS.done = function (c) {
  var p = me();
  var rk = c.reflect || reflectKind(c.right / c.total), line = TALK[rk][0];
  return bar('Round done', 'home') + teacher('<p>' + esc(named(line, p, true)) + '</p>' + (c.miss.length ? '<p>Let\'s keep practising ' + c.miss.slice(0, 3).map(keyText).map(function (t) { return esc(t.replace(/ = \d+$/, '')); }).join(' and ') + '. Tap one below and I\'ll show you the trick.</p>' : '<p>You didn\'t need a single trick this time!</p>'), 'cheer') +
    '<div class="card center pop"><div style="font-size:44px">' + stars(c.stars) + '</div>' +
    '<h2 style="margin-top:6px">' + c.right + ' out of ' + c.total + ' right first time</h2>' +
    '<p>Best streak: 🔥 ' + c.best + (c.mode === 'race' ? ' · Shells: 🐚 ' + c.shells + ' (best ' + (p.st.bestShells || 0) + ')' : '') + '</p>' +
    (c.got.length ? '<p><b>New badge' + (c.got.length > 1 ? 's' : '') + ':</b> ' + c.got.map(function (b) { return b[1] + ' ' + b[2]; }).join(', ') + '</p>' : '') + '</div>' +
    (c.miss.length ? '<div class="card"><h3>Facts to practise</h3><div class="row" style="margin-top:8px">' + c.miss.map(function (k) { return '<button data-act="cell" data-k="' + k + '" style="flex:0 0 auto">' + keyText(k) + '</button>'; }).join('') + '</div><p class="small mut">Tap a fact to see a trick for it.</p></div>' : '') +
    '<div class="grid2"><button class="prim" data-act="again">▶️ Play again</button>' + (c.miss.length ? '<button class="yel" data-act="practiseMiss">🎯 Practise these</button>' : '<button data-go="map">🗺️ Fact map</button>') + '</div>' +
    '<p><button class="wide" data-go="home">🏠 Menu</button></p>';
};
function keyText(k) { var m = /^([md])(\d+)x(\d+)$/.exec(k); if (!m) return k; var a = +m[2], b = +m[3]; return m[1] === 'm' ? a + ' × ' + b + ' = ' + a * b : a * b + ' ÷ ' + b + ' = ' + a; }
function keyQ(k) { var m = /^([md])(\d+)x(\d+)$/.exec(k); var a = +m[2], b = +m[3]; return m[1] === 'm' ? { op: 'm', x: a, y: b } : { op: 'd', x: a * b, y: b }; }
ACTS.again = function () { var c = ctx; startRound(c.mode, c.facts, c.total, c.tricky); };
ACTS.practiseMiss = function () { var c = ctx, fs = c.miss.map(keyQ); startRound('practice', fs, Math.max(10, fs.length * 2), true); };
ACTS.cell = function (t) {
  var q = keyQ(t.getAttribute('data-k')), m = document.createElement('div');
  m.className = 'modal'; m.innerHTML = '<div class="card pop"><div class="tip">' + tipFor(q) + '</div>' + (q.op === 'm' ? dots(q.x, q.y) : '') + '<p><button class="prim wide" data-act="closeModal">OK</button></p></div>';
  document.body.appendChild(m); pop();
};
ACTS.closeModal = function (t) { var m = t.closest('.modal'); if (m) m.parentNode.removeChild(m); };

/* ---------- fact map ---------- */
var LVCOL = ['#ebe8f3', '#ff9c9c', '#ffd166', '#7ccf3f'];
VIEWS.map = function (c) {
  var p = me(), op = c.op || 'm', n = p.max, h = '<div class="fmap" style="grid-template-columns:repeat(' + (n + 1) + ',1fr)"><div class="fh">' + (op === 'm' ? '×' : '÷') + '</div>';
  for (var b = 1; b <= n; b++) h += '<div class="fh">' + b + '</div>';
  for (var a = 1; a <= n; a++) {
    h += '<div class="fh">' + a + '</div>';
    for (var b2 = 1; b2 <= n; b2++) { var k = op === 'm' ? fkey('m', a, b2) : fkey('d', b2, a), lv = level(p.f[k]); h += '<button class="fc" data-act="cell" data-k="' + k + '" style="background:' + LVCOL[lv] + '" aria-label="' + keyText(k) + '">' + (lv === 3 ? '✓' : '') + '</button>'; }
  }
  h += '</div>';
  var kc = knownCount(p);
  return bar('🗺️ Fact map', 'home') + '<div class="grid2" style="margin:6px 0"><button' + (op === 'm' ? ' class="on"' : '') + ' data-go="map" data-ctx=\'{"op":"m"}\'>× Times</button><button' + (op === 'd' ? ' class="on"' : '') + ' data-go="map" data-ctx=\'{"op":"d"}\'>÷ Divide</button></div>' +
    '<div class="card flat" style="padding:10px">' + h + '</div>' +
    '<div class="row small" style="gap:6px"><span class="chip"><i class="sw" style="background:' + LVCOL[3] + '"></i>Known</span><span class="chip"><i class="sw" style="background:' + LVCOL[2] + '"></i>Getting there</span><span class="chip"><i class="sw" style="background:' + LVCOL[1] + '"></i>Tricky</span><span class="chip"><i class="sw" style="background:' + LVCOL[0] + '"></i>Not tried</span></div>' +
    (op === 'm' ? '<p class="small mut">' + kc[0] + ' of ' + kc[1] + ' times facts known. 7 × 8 and 8 × 7 are the same fact, so they share a colour.</p>' : '<p class="small mut">Each row is the number you divide by.</p>') +
    '<p class="small mut">A fact turns green after three right answers in a row, each in under 5 seconds on average. Tap any square for a trick.</p>';
};

/* ---------- tricks page ---------- */
VIEWS.learn = function () {
  var rows = [[2, 'Double it.', '7 × 2: 7 + 7 = 14'], [10, 'Digits move one place left.', '7 × 10 = 70'], [5, 'Half of times 10.', '7 × 5: half of 70 = 35'], [4, 'Double, then double again.', '7 × 4: 14, 28'], [3, 'Double, then add one more.', '7 × 3: 14 + 7 = 21'], [6, 'Times 5, then add one more.', '7 × 6: 35 + 7 = 42'], [8, 'Double three times.', '7 × 8: 14, 28, 56'], [9, 'Times 10, then take one away.', '7 × 9: 70 − 7 = 63'], [11, 'Up to 9: write the digit twice.', '7 × 11 = 77'], [12, 'Times 10 plus times 2.', '7 × 12: 70 + 14 = 84'], [7, 'Times 5 plus times 2.', '7 × 7: 35 + 14 = 49']];
  return bar('💡 Tricks', 'home') + '<div class="card"><p>Turn-around rule: <b>3 × 8 is the same as 8 × 3</b>. If one table is hard, use the other number\'s trick.</p></div>' +
    rows.map(function (r) { return '<div class="card flat" style="padding:12px 14px;margin:8px 0"><b style="font-family:\'Baloo 2\',sans-serif;font-size:24px">×' + r[0] + '</b> &nbsp;' + r[1] + '<br><span class="mut small">' + r[2] + '</span></div>'; }).join('') +
    '<div class="card"><p>Dividing undoes times. <b>56 ÷ 8</b>: what times 8 makes 56? 7 × 8 = 56, so 56 ÷ 8 = 7.</p></div>';
};

/* ---------- badges ---------- */
function BADGES() {
  var b = [['first', '🎉', 'First round'], ['streak10', '🔥', '10 in a row'], ['streak25', '🌋', '25 in a row'], ['c100', '💯', '100 right'], ['c500', '🏆', '500 right'], ['div50', '➗', '50 divisions right'], ['speedy', '⚡', '10 quick answers in a round'], ['race3', '🌊', '3 stars in a Tide Race']];
  for (var t = 2; t <= 12; t++) b.push(['t' + t, '×' + t, 'Table of ' + t + ' known']);
  b.push(['all', '👑', 'Every fact known']);
  return b;
}
function tableKnown(p, t) { for (var b = 1; b <= p.max; b++) if (level(p.f[fkey('m', t, b)]) !== 3) return false; return true; }
function checkBadges(p, c, st) {
  var got = [], give = function (id) { if (!p.badges[id]) { p.badges[id] = today(); var b = BADGES().filter(function (x) { return x[0] === id; })[0]; if (b) got.push(b); } };
  give('first'); if (p.st.streak >= 10) give('streak10'); if (p.st.streak >= 25) give('streak25'); if (p.st.right >= 100) give('c100'); if (p.st.right >= 500) give('c500');
  if (p.st.div >= 50) give('div50'); if (c.quick >= 10) give('speedy'); if (c.mode === 'race' && st === 3) give('race3');
  var all = true; for (var t = 2; t <= 12; t++) { if (t <= p.max && tableKnown(p, t)) give('t' + t); else if (t <= p.max) all = false; }
  if (all && tableKnown(p, 1)) give('all');
  return got;
}
VIEWS.badges = function () {
  var p = me();
  return bar('🏅 Badges', 'home') + '<div class="grid3">' + BADGES().map(function (b) { var has = p.badges[b[0]]; return '<div class="badge' + (has ? '' : ' no') + '"><span class="ic"' + (b[1].charAt(0) === '×' ? ' style="font-family:\'Baloo 2\',sans-serif;font-weight:800;font-size:30px;line-height:43px"' : '') + '>' + b[1] + '</span>' + b[2] + '</div>'; }).join('') + '</div>' +
    '<p class="small mut center">A table badge needs every fact in that table to be green on the fact map.</p>';
};

/* ---------- grown-ups ---------- */
function grownExtra() {
  var p = me(); if (!p) return '';
  return '<div class="card"><h3>' + esc(p.name) + '\'s settings</h3><p class="small">Tables go up to:</p><div class="grid2"><button data-act="setMax" data-v="10"' + (p.max === 10 ? ' class="on"' : '') + '>10 × 10</button><button data-act="setMax" data-v="12"' + (p.max === 12 ? ' class="on"' : '') + '>12 × 12</button></div>' +
    '<p class="small" style="margin-top:12px">Tide Race speed (seconds per question):</p><div class="grid3">' + ['calm', 'normal', 'fast'].map(function (s) { return '<button data-act="setSpeed" data-v="' + s + '"' + (p.speed === s ? ' class="on"' : '') + '>' + s.charAt(0).toUpperCase() + s.slice(1) + ' ' + SPEEDS[s] + 's</button>'; }).join('') + '</div>' +
    '<p class="small mut" style="margin-top:12px">How it works: each fact is tracked on its own. Facts your child gets wrong come back more often (a few questions later, and in later rounds) until they are right three times in a row, quickly. Every wrong answer shows a trick and a picture of the fact. The fact map shows progress at a glance.</p></div>';
}
ACTS.setMax = function (t) { var p = me(); p.max = +t.getAttribute('data-v'); p.sel.tabs = p.sel.tabs.filter(function (x) { return x <= p.max; }); if (!p.sel.tabs.length) p.sel.tabs = [2, 5, 10]; save(); render(); };
ACTS.setSpeed = function (t) { me().speed = t.getAttribute('data-v'); save(); render(); };

if (TEST) window.__g = { ctx: function () { return ctx; }, DB: DB, ans: ans, level: level, fkey: fkey };
render();
