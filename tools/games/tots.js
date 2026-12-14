/* ---------- Little ones (ages 3 to 5): shared by Counting Garden, Rainbow Shapes, ABC Safari and Puzzle Pals ----------
   No reading needed: Miss Emma says every instruction (tap her to hear it again), buttons are big pictures, a wrong tap
   wiggles and gently asks to try again, and after two wrong taps the right answer glows. Five questions make a round,
   and every round earns a sticker for the sticker book. Each game defines makeQ(level) and, for special rounds, its own view. */
var LV = DATA.levels, PER = 5;
function newPlayer() { return { st: {}, stick: [] }; }
function lvIndex(id) { for (var i = 0; i < LV.length; i++) if (LV[i].id === id) return i; return 0; }
function totsStart() {
  if (!DB.players.length) addPlayer('Little explorer', '🐣');
  render();
}
function sayHome() { say(DATA.home[0]); }

/* ---------- home ---------- */
var homeSaid = false;
VIEWS.home = function () {
  var p = me(), total = 0; LV.forEach(function (l) { total += p.st[l.id] || 0; });
  return bar(GAME.title) + '<div class="hero tothero"><h1>' + GAME_EMOJI + ' ' + esc(GAME.title) + '</h1><p>' + esc(GAME_SUB) + '</p></div>' +
    '<button class="totemma" data-act="homeSay" aria-label="Hear Miss Emma"><span class="tface">' + TEACH.face + '</span><span class="tsay"><span class="tname">' + TEACH.name + '</span>' + esc(DATA.home[0]) + ' 🔊</span></button>' +
    '<div class="tiles">' + LV.map(function (l, i) {
      var got = p.st[l.id] || 0;
      return '<button class="tile' + (got ? '' : ' new') + '" data-act="lv" data-i="' + i + '" aria-label="' + esc(l.title) + '"><span class="ti">' + l.icon + '</span><span class="tt">' + esc(l.title) + '</span>' + stars(got) + '</button>';
    }).join('') + '</div>' +
    '<div class="grid2" style="margin-top:14px"><button class="yel" data-go="stickers">📒 Stickers <b>' + p.stick.length + '</b></button><button data-go="gate" data-ctx=\'{"to":"grown"}\'>⚙️ Grown-ups</button></div>';
};
AFTER.home = function () { if (!homeSaid) { homeSaid = true; setTimeout(function () { if (screen === 'home') sayHome(); }, 350); } };
ACTS.homeSay = function () { sayHome(); };
ACTS.lv = function (t) { startLevel(+t.getAttribute('data-i')); };

/* ---------- sticker book ---------- */
VIEWS.stickers = function () {
  var p = me(), all = DATA.stickers;
  return bar('📒 Stickers', 'home') + '<div class="card center"><p class="small mut">' + p.stick.length + ' of ' + all.length + ' stickers. Finish a game to win a new one.</p><div class="book">' +
    all.map(function (s) { var on = p.stick.indexOf(s) >= 0; return '<span class="stk' + (on ? '' : ' no') + '">' + (on ? s : '❔') + '</span>'; }).join('') + '</div></div>';
};

/* ---------- a round of questions ---------- */
function startLevel(i) {
  var l = LV[i], c = { li: i, n: 0, first: 0, miss: 0, busy: false, prev: [] };
  if (typeof startSpecial === 'function' && startSpecial(l, c)) return;
  c.q = makeQ(l, c); go('q', c);
}
function dots(c, of) { var h = '<div class="dots">'; for (var i = 0; i < (of || PER); i++) h += '<i class="' + (i < c.n ? 'on' : i === c.n ? 'now' : '') + '"></i>'; return h + '</div>'; }
function emmaBtn(line) { return '<button class="totemma small" data-act="again" aria-label="Hear it again"><span class="tface">' + TEACH.face + '</span><span class="tsay">' + esc(line) + ' 🔊</span></button>'; }
VIEWS.q = function (c) {
  var l = LV[c.li], q = c.q;
  return bar(l.icon + ' ' + esc(l.title), 'home') + dots(c) + emmaBtn(q.say[q.say.length - 1]) +
    (q.show ? '<div class="show pop">' + q.show + '</div>' : '') +
    '<div class="opts o' + (q.cols || q.opts.length) + '">' + q.opts.map(function (o, i) {
      var cls = (o.cls || '') + (c.picked === i ? ' right' : '') + (q.bad && q.bad[i] ? ' wrongx' : '') + (q.glow && o.ok ? ' glow' : '');
      return '<button class="opt ' + cls + '" data-act="tap" data-i="' + i + '" aria-label="' + esc(o.label || 'choice ' + (i + 1)) + '">' + o.html + '</button>';
    }).join('') + '</div>';
};
AFTER.q = function (c) { if (!c.q.said) { c.q.said = true; say(c.q.say); } };
ACTS.again = function () { var q = ctx.q; if (q) say(q.say); };
ACTS.tap = function (t) {
  var c = ctx, q = c.q, i = +t.getAttribute('data-i'), o = q.opts[i]; if (c.busy || !o) return;
  if (o.ok) {
    c.busy = true; c.picked = i; if (!q.wrong) c.first++; ding();
    var lines = [pick(DATA.praise)].concat(q.after ? [q.after] : []), tok = c.n, t0 = Date.now(); render(); confettiAt(document.querySelectorAll('.opt')[i] || t);
    var nx = function () { if (ctx === c && c.n === tok && c.busy) totsNext(c); };
    say(lines, function () { setTimeout(nx, Math.max(250, 1100 - (Date.now() - t0))); });
    setTimeout(nx, 7000); /* in case the voice never finishes */
  } else {
    q.wrong = (q.wrong || 0) + 1; c.miss++; q.bad = q.bad || {}; q.bad[i] = 1; if (q.wrong >= 2) q.glow = true;
    oops(); render(); var b = document.querySelectorAll('.opt')[i]; if (b) { b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); }
    say(q.wrong >= 2 && q.hint ? [pick(DATA.try), q.hint] : [pick(DATA.try)]);
  }
};
function confettiAt(el) { try { var r = el.getBoundingClientRect(); for (var k = 0; k < 7; k++) { var s = document.createElement('div'); s.className = 'spark'; s.textContent = pick(['⭐', '✨', '🌟']); s.style.left = (r.left + r.width / 2) + 'px'; s.style.top = (r.top + r.height / 2) + 'px'; s.style.setProperty('--dx', (Math.random() * 160 - 80) + 'px'); s.style.setProperty('--dy', (-60 - Math.random() * 90) + 'px'); document.body.appendChild(s); setTimeout((function (x) { return function () { if (x.parentNode) x.parentNode.removeChild(x); }; })(s), 900); } } catch (e) {} }
/* move on: after PER questions the round ends */
function totsNext(c, firstTry) {
  if (ctx !== c) return; if (firstTry === true) c.first++;
  c.n++; c.busy = false; c.picked = null;
  if (c.n >= (c.per || PER)) return totsFinish(c, c.first, c.per || PER);
  c.q = makeQ(LV[c.li], c); render();
}
function totsFinish(c, good, of) {
  var p = me(), l = LV[c.li], s = good >= of - 1 ? 3 : good >= Math.ceil(of / 2) ? 2 : 1;
  p.st[l.id] = Math.max(p.st[l.id] || 0, s);
  var left = DATA.stickers.filter(function (x) { return p.stick.indexOf(x) < 0; }), sticker = left.length ? pick(left) : pick(DATA.stickers);
  if (left.length) p.stick.push(sticker); save();
  go('done', { li: c.li, stars: s, sticker: sticker }); fanfare(); confetti(22, ['⭐', '✨', '🎉', sticker]);
}
VIEWS.done = function (c) {
  var nx = LV[c.li + 1];
  return bar('🎉', 'home') + '<div class="card center pop doneCard"><div class="bigstk">' + c.sticker + '</div><div style="font-size:40px">' + stars(c.stars) + '</div></div>' +
    '<div class="grid' + (nx ? '3' : '2') + ' donebtns"><button class="yel" data-act="lv" data-i="' + c.li + '" aria-label="Play again">🔁</button>' +
    (nx ? '<button class="prim" data-act="lv" data-i="' + (c.li + 1) + '" aria-label="Next game: ' + esc(nx.title) + '">' + nx.icon + ' ▶</button>' : '') +
    '<button data-go="home" aria-label="Menu">🏠</button></div>';
};
AFTER.done = function () { say(pick(DATA.end)); };

/* ---------- helpers for the games ---------- */
function choices(right, pool, n) { /* right answer plus n-1 others from pool, shuffled */
  var others = shuffle(pool.filter(function (x) { return x !== right; })).slice(0, n - 1); return shuffle([right].concat(others));
}
function fresh(c, pool, key) { /* avoid asking the same thing twice in a row */
  var cand = pool.filter(function (x) { return c.prev.indexOf(key ? key(x) : x) < 0; }); var v = pick(cand.length ? cand : pool);
  c.prev.push(key ? key(v) : v); if (c.prev.length > Math.min(3, pool.length - 1)) c.prev.shift(); return v;
}
function onKey(e) { if (screen === 'gate') { if (/^[0-9]$/.test(e.key)) PADS.gate(e.key); else if (e.key === 'Backspace') PADS.gate('⌫'); else if (e.key === 'Enter') PADS.gate('✓'); } }
function grownExtra() {
  return '<div class="card"><h3>How it works</h3><p class="small">' + GAME_HOW + '</p><p class="small">Made for ages 3 to 5. Miss Emma reads every instruction aloud, so no reading is needed: tap her speech bubble to hear it again. ' +
    'A wrong tap wiggles and she asks your child to try again; after two wrong taps the right answer glows. Every finished game earns a sticker for the sticker book.</p>' +
    '<p class="small mut">Tip: sit with your child for the first few games, say the words together and count out loud.</p></div>';
}
