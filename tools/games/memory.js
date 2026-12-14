/* ---------- Puzzle Pals (ages 3 to 5) ---------- */
var GAME_EMOJI = '🧩', GAME_SUB = 'Memory and puzzles with Miss Emma', GAME_HOW = 'Seven games: find the pairs with 4, 6, 8 and 12 cards, shadow match, odd one out and what comes next (simple patterns).';
var PICS = DATA.pics, ANIMALS = PICS.slice(0, 16);
function makeQ(l, c) {
  if (l.kind === 'shadow') {
    var t = fresh(c, PICS), ch = choices(t, PICS, 3);
    return { say: [DATA.shadow], show: '<span class="shadow">' + t + '</span>', opts: ch.map(function (x) { return { html: x, ok: x === t }; }) };
  }
  if (l.kind === 'odd') {
    var a = fresh(c, PICS), b = pick(PICS.filter(function (x) { return x !== a; })), pos = rint(0, 3), o = [];
    for (var i = 0; i < 4; i++) o.push({ html: i === pos ? b : a, ok: i === pos });
    return { say: [DATA.odd], cols: 2, opts: o };
  }
  /* what comes next: AB, then AAB and ABC patterns */
  var types = c.n < 2 ? ['AB'] : ['AB', 'AAB', 'ABB', 'ABC'], ty = pick(types), set = shuffle(PICS).slice(0, 3);
  var unit = ty.split('').map(function (k) { return set['ABC'.indexOf(k)]; }), seq = [];
  while (seq.length < 6) seq = seq.concat(unit);
  var ans = seq[5], used = unit.filter(function (x, i) { return unit.indexOf(x) === i; }), opts = shuffle(used);
  return { say: [DATA.next], show: '<span class="seq">' + seq.slice(0, 5).map(function (x) { return '<span>' + x + '</span>'; }).join('') + '<span class="qm">?</span></span>', cols: opts.length, opts: opts.map(function (x) { return { html: x, ok: x === ans }; }) };
}
/* find the pairs */
function startSpecial(l, c) {
  if (l.kind !== 'pairs') return false;
  var pics = shuffle(PICS).slice(0, l.n); c.cards = shuffle(pics.concat(pics)).map(function (e) { return { e: e, up: false, got: false }; }); c.open = []; c.moves = 0; c.said = false;
  go('pairs', c); return true;
}
VIEWS.pairs = function (c) {
  var l = LV[c.li], n = c.cards.length, cols = n <= 4 ? 2 : n === 6 ? 3 : 4, got = c.cards.filter(function (x) { return x.got; }).length / 2;
  return bar(l.icon + ' ' + esc(l.title), 'home') + dots({ n: got }, n / 2) + emmaBtn(DATA.pairs) +
    '<div class="cards c' + cols + '">' + c.cards.map(function (x, i) { return '<button class="mc' + (x.up || x.got ? ' up' : '') + (x.got ? ' got' : '') + '" data-act="flip" data-i="' + i + '" aria-label="' + (x.up || x.got ? x.e : 'card') + '">' + (x.up || x.got ? '<span>' + x.e + '</span>' : '<span class="back">🐚</span>') + '</button>'; }).join('') + '</div>';
};
AFTER.pairs = function (c) { if (!c.said) { c.said = true; say(DATA.pairs); } };
ACTS.again = function () { if (screen === 'pairs') say(DATA.pairs); else if (ctx.q) say(ctx.q.say); };
ACTS.flip = function (t) {
  var c = ctx, i = +t.getAttribute('data-i'), k = c.cards[i]; if (c.busy || k.up || k.got) return;
  k.up = true; c.open.push(i); pop(); render(); if (c.open.length < 2) return;
  c.moves++; var a = c.cards[c.open[0]], b = c.cards[c.open[1]];
  if (a.e === b.e) {
    a.got = b.got = true; a.up = b.up = false; c.open = []; ding(); render();
    if (c.cards.every(function (x) { return x.got; })) { c.busy = true; var pr = c.cards.length / 2, good = c.moves <= pr + 1 ? pr : c.moves <= pr * 2 ? Math.ceil(pr / 2) : 0; say(pick(DATA.pairYes), function () { setTimeout(function () { if (ctx === c) totsFinish(c, good, pr); }, 300); }); setTimeout(function () { if (ctx === c && c.busy) totsFinish(c, good, pr); }, 5000); }
    else say(pick(DATA.pairYes));
  } else {
    c.busy = true; setTimeout(function () { if (ctx !== c) return; a.up = b.up = false; c.open = []; c.busy = false; render(); }, 1100);
  }
};
if (TEST) window.__g = { ctx: function () { return ctx; }, DB: DB };
totsStart();
