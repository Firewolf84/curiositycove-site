/* ---------- ABC Safari (ages 3 to 5) ---------- */
var GAME_EMOJI = '🦁', GAME_SUB = 'Letters and sounds with Miss Emma', GAME_HOW = 'Six games: meet the letters (tap a letter to hear "B is for ball"), find the letter A to M and N to Z, first sounds (which picture starts with S?) and matching big and small letters.';
var LET = DATA.letters;
function letHtml(l, big) { return '<span class="let">' + (big ? l.toUpperCase() : l) + '</span>'; }
function rangeOf(l) { return LET.slice(l.from, l.to); }
function makeQ(l, c) {
  var pool = rangeOf(l), t = fresh(c, pool, function (x) { return x[0]; }), ch = choices(t, pool, 3);
  if (l.kind === 'find') return { say: [DATA.find[t[0]]], opts: ch.map(function (x) { return { html: letHtml(x[0], true), ok: x === t, label: x[0] }; }), after: DATA.isFor[t[0]], hint: DATA.find[t[0]] };
  if (l.kind === 'starts') return { say: [DATA.starts[t[0]]], show: letHtml(t[0], true) + '<span class="let lsm">' + t[0] + '</span>', opts: ch.map(function (x) { return { html: x[2], ok: x === t, label: x[1] }; }), after: DATA.isFor[t[0]], hint: DATA.starts[t[0]] };
  /* small: the big letter is shown; find its small partner (look-alikes such as b, d, p, q appear together) */
  var alike = { b: 'dpq', d: 'bpq', p: 'qbd', q: 'pdb', m: 'nw', n: 'mu', u: 'nv', w: 'mv', i: 'jl', j: 'il' }, others = alike[t[0]] ? alike[t[0]].split('') : [];
  var opts = [t[0]].concat(shuffle(others).slice(0, 2)); while (opts.length < 3) { var r = pick(LET)[0]; if (opts.indexOf(r) < 0) opts.push(r); }
  return { say: [DATA.small[t[0]]], show: letHtml(t[0], true), opts: shuffle(opts).map(function (x) { return { html: letHtml(x, false), ok: x === t[0], label: x }; }), after: DATA.isFor[t[0]], hint: DATA.small[t[0]] };
}
/* meet the letters: tap any letter; six new letters finish the round */
function startSpecial(l, c) { if (l.kind !== 'meet') return false; c.per = 6; c.seen = []; c.cur = null; go('meet', c); return true; }
VIEWS.meet = function (c) {
  var l = LV[c.li], cur = c.cur != null ? LET[c.cur] : null;
  return bar(l.icon + ' ' + esc(l.title), 'home') + dots({ n: Math.min(c.seen.length, c.per) }, c.per) + emmaBtn(DATA.explore) +
    (cur ? '<div class="show pop meetcard">' + letHtml(cur[0], true) + '<span class="let lsm">' + cur[0] + '</span><span class="mpic">' + cur[2] + '</span><span class="mword">' + esc(cur[1]) + '</span></div>' : '') +
    '<div class="abc">' + LET.map(function (x, i) { return '<button class="ab' + (c.seen.indexOf(i) >= 0 ? ' seen' : '') + (c.cur === i ? ' now' : '') + '" data-act="meetL" data-i="' + i + '" aria-label="' + x[0] + '">' + x[0].toUpperCase() + '<small>' + x[0] + '</small></button>'; }).join('') + '</div>';
};
AFTER.meet = function (c) { if (!c.said) { c.said = true; say(DATA.explore); } };
ACTS.again = function () { if (screen === 'meet') say(ctx.cur != null ? DATA.isFor[LET[ctx.cur][0]] : DATA.explore); else if (ctx.q) say(ctx.q.say); };
ACTS.meetL = function (t) {
  var c = ctx, i = +t.getAttribute('data-i'); if (c.busy) return; c.cur = i; pop();
  var isNew = c.seen.indexOf(i) < 0; if (isNew) c.seen.push(i); render();
  var done = isNew && c.seen.length === c.per;
  if (done) { c.busy = true; say(DATA.isFor[LET[i][0]], function () { setTimeout(function () { if (ctx === c) totsFinish(c, c.per, c.per); }, 400); }); setTimeout(function () { if (ctx === c && c.busy) totsFinish(c, c.per, c.per); }, 6000); }
  else say(DATA.isFor[LET[i][0]]);
};
if (TEST) window.__g = { ctx: function () { return ctx; }, DB: DB };
totsStart();
