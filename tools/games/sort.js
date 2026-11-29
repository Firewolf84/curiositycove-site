/* ---------- Science Sort ---------- */
var ROUNDS = DATA.rounds, PER = 8, CHAINS_PER = 3;
function newPlayer() { return { st: {}, les: {}, done: 0 }; }
function chipHtml(it, act, i, cls) { return '<button class="chip2' + (cls ? ' ' + cls : '') + '" data-act="' + act + '" data-i="' + i + '"><span class="e">' + it[0] + '</span><span>' + esc(it[1]) + '</span></button>'; }

/* ---------- home ---------- */
VIEWS.home = function () {
  var p = me(), total = 0; ROUNDS.forEach(function (r) { total += p.st[r.id] || 0; });
  return bar('Science Sort') + '<div class="hero"><h1>🔬 Science Sort</h1><p>Sort, think and explain with Miss Emma.</p><p class="small">⭐ ' + total + ' of ' + ROUNDS.length * 3 + ' stars</p></div>' + greeting(p) +
    '<div class="menu">' + ROUNDS.map(function (r, i) { var got = p.st[r.id] || 0; return '<button data-act="round" data-i="' + i + '"' + (got ? '' : ' class="yel"') + '><span class="ic">' + r.icon + '</span><span style="flex:1">' + esc(r.title) + '<small>Ages ' + r.age + '</small></span>' + stars(got) + '</button>'; }).join('') +
    '<button data-go="gate" data-ctx=\'{"to":"grown"}\'><span class="ic">⚙️</span><span>Grown-ups<small>Players, how it works.</small></span></button></div>';
};
function roundVisual(r, k) {
  if (r.chain) return k === 1 ? '<div class="chainrow small">' + r.chains[0].map(function (x, i) { return (i ? '<span class="arr">→</span>' : '') + '<span class="link"><span class="e">' + x[0] + '</span>' + esc(x[1]) + '</span>'; }).join('') + '</div>' : '';
  if (k !== 1 && k !== 2) return '';
  return '<div class="binsmini">' + r.bins.map(function (b) { return '<span class="chip">' + b[0] + ' ' + esc(b[1]) + '</span>'; }).join(' ') + '</div>';
}
ACTS.round = function (t) { var i = +t.getAttribute('data-i'), p = me(); if (!p.les[ROUNDS[i].id]) return roundLesson(i); go('intro', { ri: i }); };
function roundLesson(i) {
  var r = ROUNDS[i];
  startLesson({ title: r.icon + ' ' + r.title, steps: r.lesson.map(function (l, k) { return [l, roundVisual(r, k)]; }), doneLabel: "▶️ Let's sort", onDone: function () { var p = me(); p.les[r.id] = today(); save(); startRound(i); } });
}
VIEWS.intro = function (c) {
  var r = ROUNDS[c.ri];
  return bar(r.icon + ' ' + esc(r.title), 'home') + teacher('<p>' + esc(named(talk('start'), me())) + '</p><p class="small">' + esc(r.lesson[1]) + '</p>', 'hello') + roundVisual(r, 1) +
    '<div class="grid2" style="margin-top:12px"><button data-act="relesson">💡 Show me again</button><button class="prim" data-act="begin">▶️ Start</button></div>';
};
AFTER.intro = function () { say(talk('start')); };
ACTS.relesson = function () { roundLesson(ctx.ri); };
ACTS.begin = function () { startRound(ctx.ri); };
function startRound(i) {
  var r = ROUNDS[i];
  if (r.chain) return go('chain', { ri: i, chains: shuffle(r.chains).slice(0, CHAINS_PER), ci: 0, miss: 0, tries: 0, streak: 0, first: true });
  go('sort', { ri: i, items: shuffle(r.items).slice(0, PER), placed: {}, sel: null, miss: 0, done: 0, streak: 0, first: true });
}

/* ---------- sorting ---------- */
VIEWS.sort = function (c) {
  var r = ROUNDS[c.ri], left = c.items.map(function (it, i) { return [it, i]; }).filter(function (x) { return c.placed[x[1]] == null; });
  var h = '<div class="row" style="margin:4px 0 8px"><div class="prog" style="flex:5"><i style="width:' + Math.round(100 * c.done / c.items.length) + '%"></i></div><div style="flex:0 0 auto">' + c.done + '/' + c.items.length + '</div></div>';
  if (c.msg) h += teacher('<p>' + c.msg + '</p>', (c.good ? 'cheer' : 'coach') + ' small pop');
  h += '<div class="pool">' + (left.length ? left.map(function (x) { return chipHtml(x[0], 'sel', x[1], c.sel === x[1] ? 'on' : ''); }).join('') : '<span class="mut small">All sorted!</span>') + '</div>';
  h += '<p class="small mut center">' + (c.sel != null ? 'Now tap the box for <b>' + esc(c.items[c.sel][1]) + '</b>.' : 'Tap a picture, then tap the box it belongs in.') + '</p>';
  h += '<div class="bins b' + r.bins.length + '">' + r.bins.map(function (b, bi) {
    var inside = c.items.map(function (it, i) { return c.placed[i] === bi ? '<span class="in' + (c.wrongAt === i ? ' fixed' : '') + '" title="' + esc(it[1]) + '">' + it[0] + '</span>' : ''; }).join('');
    return '<button class="bin' + (c.sel != null ? ' ready' : '') + '" data-act="drop" data-b="' + bi + '"><span class="bh"><span class="be">' + b[0] + '</span>' + esc(b[1]) + '</span><span class="binside">' + inside + '</span></button>';
  }).join('') + '</div>';
  return bar(r.icon + ' ' + esc(r.title), 'home') + h;
};
AFTER.sort = function (c) { if (c.first) { c.first = false; say('Tap a picture, then tap the box it belongs in.'); } };
ACTS.sel = function (t) { var c = ctx; c.sel = +t.getAttribute('data-i'); pop(); render(); };
ACTS.drop = function (t) {
  var c = ctx, r = ROUNDS[c.ri]; if (c.sel == null) { toast('Tap a picture first.'); return; }
  var i = c.sel, it = c.items[i], b = +t.getAttribute('data-b'); c.sel = null; c.done++;
  if (b === it[2]) {
    c.placed[i] = b; c.streak++; c.wrongAt = null;
    var pr = praise(c, false, null); c.good = true; c.msg = esc(pr.text) + ' <span class="small">' + esc(it[3]) + '</span>'; ding(); say(pr.big ? [pr.line, it[3]] : it[3]);
  } else {
    c.placed[i] = it[2]; c.miss++; c.streak = 0; c.wrongAt = i;
    var wl = talk('wrong'); c.good = false; c.msg = esc(named(wl, me())) + ' ' + it[0] + ' goes in <b>' + esc(r.bins[it[2]][1]) + '</b>. ' + esc(it[3]); oops(); say([wl, it[3]]);
  }
  render();
  if (c.done >= c.items.length) setTimeout(function () { if (screen === 'sort' && ctx === c) finishRound(c, c.items.length); }, 2600);
};

/* ---------- food chains ---------- */
VIEWS.chain = function (c) {
  var r = ROUNDS[c.ri], ch = c.chains[c.ci];
  if (!c.pool) { c.pool = shuffle(ch.map(function (x, i) { return i; })); c.slots = ch.map(function () { return null; }); c.locked = ch.map(function () { return false; }); }
  var h = '<div class="row" style="margin:4px 0 8px"><div class="prog" style="flex:5"><i style="width:' + Math.round(100 * c.ci / c.chains.length) + '%"></i></div><div style="flex:0 0 auto">Chain ' + (c.ci + 1) + ' of ' + c.chains.length + '</div></div>';
  h += '<p class="center">Put them in order, starting with the sun.</p><div class="chainrow n' + ch.length + '">' + c.slots.map(function (s, i) {
    var it = s == null ? null : ch[s];
    return (i ? '<span class="arr">→</span>' : '') + '<button class="slot2' + (c.locked[i] ? ' good' : '') + (c.marks && c.marks[i] === 0 ? ' bad' : '') + '" data-act="unslot" data-i="' + i + '">' + (it ? '<span class="e">' + it[0] + '</span><span class="small">' + esc(it[1]) + '</span>' : '<span class="mut">' + (i + 1) + '</span>') + '</button>';
  }).join('') + '</div>';
  if (!c.show && !c.okNow) h += '<div class="pool">' + c.pool.map(function (k) { return c.slots.indexOf(k) >= 0 ? '' : chipHtml(ch[k], 'toslot', k); }).join('') + '</div><p><button class="prim wide" data-act="checkChain"' + (c.slots.indexOf(null) >= 0 ? ' disabled' : '') + '>✓ Check my chain</button></p>';
  if (c.msg) h += teacher('<p>' + c.msg + '</p>', (c.okNow ? 'cheer' : 'coach') + ' pop');
  if (c.show) h += '<button class="prim wide" data-act="nextChain">Next ▶</button>';
  return bar(r.icon + ' ' + esc(r.title), 'home') + h;
};
AFTER.chain = function (c) { if (c.first) { c.first = false; say('Build the food chain, starting with the sun.'); } };
ACTS.toslot = function (t) { var c = ctx, k = +t.getAttribute('data-i'), i = c.slots.indexOf(null); while (i >= 0 && c.locked[i]) i = c.slots.indexOf(null, i + 1); if (i < 0) return; c.slots[i] = k; c.marks = null; c.msg = ''; pop(); render(); };
ACTS.unslot = function (t) { var c = ctx, i = +t.getAttribute('data-i'); if (c.locked[i] || c.slots[i] == null || c.show || c.okNow) return; c.slots[i] = null; pop(); render(); };
ACTS.checkChain = function () {
  var c = ctx, ch = c.chains[c.ci]; if (c.slots.indexOf(null) >= 0) return;
  var ok = c.slots.every(function (s, i) { return s === i; });
  if (ok) { if (c.tries === 0) c.streak++; else c.streak = 0; var pr = praise(c, c.tries > 0, null); c.okNow = true; c.msg = esc(pr.text) + ' ' + chainText(ch); ding(); say(pr.line); render(); setTimeout(function () { if (screen === 'chain' && ctx === c) ACTS.nextChain(); }, 2200); return; }
  c.tries++; if (c.tries === 1) c.miss++; c.streak = 0; oops();
  if (c.tries >= 2) { var wl = talk('wrong'); c.show = true; c.slots = ch.map(function (x, i) { return i; }); c.locked = ch.map(function () { return true; }); c.marks = null; c.msg = esc(named(wl, me())) + ' ' + chainText(ch); say([wl, DATA.voice[3]]); render(); return; }
  c.marks = c.slots.map(function (s, i) { return s === i ? 1 : 0; }); c.slots.forEach(function (s, i) { if (s === i) c.locked[i] = true; });
  var hl = talk('hint'); c.msg = esc(hl) + ' The green ones are in the right place.'; say(hl); render();
  setTimeout(function () { if (screen !== 'chain' || ctx !== c) return; c.slots = c.slots.map(function (s, i) { return c.locked[i] ? s : null; }); c.marks = null; render(); }, 1100);
};
function chainText(ch) { return 'Energy goes from ' + ch.map(function (x) { return x[1]; }).join(' to ') + '.'; }
ACTS.nextChain = function () { var c = ctx; if (screen !== 'chain') return; c.ci++; c.pool = null; c.tries = 0; c.msg = ''; c.show = false; c.okNow = false; if (c.ci >= c.chains.length) return finishRound(c, c.chains.length); render(); };

/* ---------- end of a round ---------- */
function finishRound(c, n) {
  var p = me(), r = ROUNDS[c.ri], s = c.miss <= Math.floor(n / 8) ? 3 : c.miss <= Math.ceil(n * 0.35) ? 2 : 1;
  if (s > (p.st[r.id] || 0)) p.st[r.id] = s; p.done++;
  setMemo(p, 'Last time we worked on ' + r.memo + (c.miss >= 3 ? ', and some were tricky.' : ', and you did really well.'), c.miss >= 3); save();
  var rk = reflectKind((n - c.miss) / n);
  go('roundDone', { ri: c.ri, stars: s, miss: c.miss, n: n, rk: rk }); say(['Round complete!', talk(rk)]);
  if (s === 3) { fanfare(); confetti(24, ['🔬', '⭐', '✨', '🎉']); } else ding();
}
VIEWS.roundDone = function (c) {
  var p = me(), r = ROUNDS[c.ri], nx = ROUNDS[c.ri + 1];
  return bar('Round complete', 'home') + teacher('<p>' + esc(named(TALK[c.rk][0], p, true)) + '</p>' + (c.miss >= 3 ? '<p>' + esc(r.lesson[1]) + '</p>' : ''), 'cheer') +
    '<div class="card center pop"><div style="font-size:44px">' + stars(c.stars) + '</div><h2>' + r.icon + ' ' + esc(r.title) + '</h2><p>' + (c.n - c.miss) + ' of ' + c.n + ' right first time.</p></div>' +
    (nx ? '<div class="grid2"><button class="yel" data-act="round" data-i="' + c.ri + '">🔁 Again</button><button class="prim" data-act="round" data-i="' + (c.ri + 1) + '">Next: ' + nx.icon + ' ' + esc(nx.title) + '</button></div>' : '<p><button class="yel wide" data-act="round" data-i="' + c.ri + '">🔁 Again</button></p>') + '<p><button class="wide" data-go="home">🏠 Menu</button></p>';
};
function onKey(e) { if (screen === 'gate') { if (/^[0-9]$/.test(e.key)) PADS.gate(e.key); else if (e.key === 'Backspace') PADS.gate('⌫'); else if (e.key === 'Enter') PADS.gate('✓'); } }
function grownExtra() {
  return '<div class="card"><h3>How it works</h3><p class="small">Eight science rounds for ages 6 to 12: living and non-living things, animal groups, South African habitats, solids, liquids and gases, floating and sinking, magnets, conductors and insulators, and food chains. Each round starts with a short lesson. Every picture has a reason, which Miss Emma reads out after each answer, so your child learns why, not just where.</p>' +
    '<p class="small mut">Safety: the conductors round reminds children never to test plugs or sockets themselves.</p></div>';
}
if (TEST) window.__g = { ctx: function () { return ctx; }, DB: DB, ROUNDS: ROUNDS };
render();
