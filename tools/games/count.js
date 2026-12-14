/* ---------- Counting Garden (ages 3 to 5) ---------- */
var GAME_EMOJI = '🌻', GAME_SUB = 'Count with Miss Emma', GAME_HOW = 'Eight counting games: tap and count to 5 and to 10 (each tap says the next number), how many, find the number, and which group has more or fewer.';
var ITEMS = DATA.items;
function itemsHtml(e, n) { var h = ''; for (var k = 0; k < n; k++) h += '<span class="it">' + e + '</span>'; return h; }
function numOpts(n, max, k) { var pool = []; for (var v = 1; v <= max; v++) pool.push(v); return choices(n, pool, k || 3); }
function makeQ(l, c) {
  var it = fresh(c, ITEMS, function (x) { return x[0]; }), max = l.max;
  if (l.kind === 'how') {
    var n = rint(1, max);
    return { say: [DATA.howMany[it[0]]], show: '<div class="field">' + itemsHtml(it[0], n) + '</div>', opts: numOpts(n, max).map(function (v) { return { html: '<span class="num">' + v + '</span>', ok: v === n, label: String(v) }; }), after: DATA.num[n], hint: DATA.num[n] };
  }
  if (l.kind === 'find') {
    var f = rint(1, max);
    return { say: [DATA.findNum[f]], opts: numOpts(f, max, 3).map(function (v) { return { html: '<span class="num">' + v + '</span>', ok: v === f, label: String(v) }; }), hint: DATA.findNum[f] };
  }
  /* more or fewer: two groups that differ by at least 2 at first, then by 1 */
  var a = rint(1, max), b; do { b = rint(1, max); } while (Math.abs(a - b) < (c.n < 3 ? 2 : 1));
  var more = l.kind === 'more', win = more ? (a > b ? 0 : 1) : (a < b ? 0 : 1);
  return { say: [more ? DATA.more : DATA.fewer], cols: 2, opts: [a, b].map(function (v, i) { return { html: '<span class="grp">' + itemsHtml(it[0], v) + '</span>', ok: i === win, cls: 'side', label: v + ' ' + it[2] }; }), after: more ? DATA.moreYes : DATA.fewerYes };
}
/* tap and count: each tap says the next number */
function startSpecial(l, c) {
  if (l.kind !== 'tap') return false;
  c.per = 4; c.cnt = newCount(l, c); go('tapc', c); return true;
}
function newCount(l, c) { var it = fresh(c, ITEMS, function (x) { return x[0]; }), n = c.n === 0 ? Math.min(3, l.max) : rint(Math.max(2, l.max - 5), l.max); return { it: it, n: n, got: [], said: false }; }
VIEWS.tapc = function (c) {
  var l = LV[c.li], k = c.cnt, h = '';
  for (var i = 0; i < k.n; i++) { var at = k.got.indexOf(i); h += '<button class="cnt' + (at >= 0 ? ' done' : '') + '" data-act="cnt" data-i="' + i + '" aria-label="' + esc(k.it[1]) + '"><span>' + k.it[0] + '</span>' + (at >= 0 ? '<b>' + (at + 1) + '</b>' : '') + '</button>'; }
  return bar(l.icon + ' ' + esc(l.title), 'home') + dots(c, c.per) + emmaBtn(DATA.tapCount[k.it[0]]) + '<div class="cntwrap pop">' + h + '</div>' +
    (k.got.length === k.n ? '<div class="show pop"><span class="num">' + k.n + '</span></div>' : '');
};
AFTER.tapc = function (c) { if (!c.cnt.said) { c.cnt.said = true; say(DATA.tapCount[c.cnt.it[0]]); } };
ACTS.again = function () { if (screen === 'tapc') say(DATA.tapCount[ctx.cnt.it[0]]); else if (ctx.q) say(ctx.q.say); };
ACTS.cnt = function (t) {
  var c = ctx, k = c.cnt, i = +t.getAttribute('data-i'); if (k.got.indexOf(i) >= 0 || c.busy) return;
  k.got.push(i); pop(); var m = k.got.length; render();
  if (m < k.n) { say(DATA.num[m]); return; }
  c.busy = true; ding(); var tok = c.n;
  say([DATA.counted[m]], function () { setTimeout(function () { if (ctx === c && c.n === tok) nextCount(c); }, 500); });
  setTimeout(function () { if (ctx === c && c.n === tok && c.busy) nextCount(c); }, 8000);
};
function nextCount(c) { c.busy = false; c.first++; c.n++; if (c.n >= c.per) return totsFinish(c, c.first, c.per); c.cnt = newCount(LV[c.li], c); render(); }
if (TEST) window.__g = { ctx: function () { return ctx; }, DB: DB };
totsStart();
