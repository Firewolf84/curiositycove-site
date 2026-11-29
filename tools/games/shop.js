/* ---------- Spaza Shop ---------- */
var STAGES = DATA.stages, ITEMS = DATA.items, PEOPLE = DATA.people, PER = 8;
var DECOR = [[3, '🪴', 'a pot plant'], [6, '🎈', 'balloons'], [9, '💡', 'fairy lights'], [12, '🐈', 'a shop cat'], [15, '📻', 'a radio'], [18, '🌈', 'a rainbow sign'], [21, '🌻', 'sunflowers'], [24, '⭐', 'a gold star'], [27, '👑', 'the Shop Champion crown']];
function newPlayer() { return { st: {}, served: 0, all: false, les: {} }; }
function totalStars(p) { var n = 0; STAGES.forEach(function (s) { n += p.st[s.id] || 0; }); return n; }
function unlocked(p, i) { return p.all || i === 0 || (p.st[STAGES[i - 1].id] || 0) > 0; }
function fmt(c) { c = Math.round(c); var r = Math.floor(c / 100), k = c % 100; return 'R' + r + (k ? ',' + ('0' + k).slice(-2) : ''); }
function label(d) { return d < 100 ? d + 'c' : 'R' + d / 100; }
function sum(a) { var s = 0; a.forEach(function (x) { s += x; }); return s; }
function desc(a, b) { return b - a; }
function greedy(c, denoms) { var out = []; denoms.slice().sort(desc).forEach(function (d) { while (c >= d) { out.push(d); c -= d; } }); return out; }
function pickItems(n) { return shuffle(ITEMS).slice(0, n); }
function total(its) { return sum(its.map(function (x) { return x[1]; })); }
function makeOpts(t, step) { var o = [t], tries = 0; while (o.length < 3 && tries++ < 50) { var v = t + pick([-2, -1, 1, 2]) * step; if (v > 0 && o.indexOf(v) < 0) o.push(v); } return shuffle(o); }

var GEN = {
  count: function () { var m, t; do { m = []; var n = rint(2, 5); for (var i = 0; i < n; i++) m.push(pick([100, 100, 200, 200, 500])); t = sum(m); } while (t > 2000); return { kind: 'choose', money: shuffle(m), answer: t, opts: makeOpts(t, pick([100, 100, 200])) }; },
  notes: function () { var m, t; do { m = []; var nn = rint(1, 2), nc = rint(1, 3), i; for (i = 0; i < nn; i++) m.push(pick([1000, 2000])); for (i = 0; i < nc; i++) m.push(pick([100, 200, 500])); t = sum(m); } while (t > 5000); return { kind: 'choose', money: shuffle(m), answer: t, opts: makeOpts(t, pick([100, 200, 500, 1000])) }; },
  pay: function () { var it = pick(ITEMS.filter(function (x) { return x[2] <= 30; })), pr = rint(Math.max(3, it[2]), Math.min(30, it[3])) * 100; return { kind: 'pay', items: [[it, pr]], answer: pr, tray: [100, 200, 500, 1000, 2000] }; },
  add: function () { var its, t; do { its = pickItems(rint(2, 3)).map(function (it) { return [it, rint(it[2], Math.min(it[3], 40)) * 100]; }); t = total(its); } while (t > 10000); return { kind: 'pad', items: its, answer: t }; },
  change: function () { var its, t; do { its = pickItems(rint(1, 2)).map(function (it) { return [it, rint(it[2], Math.min(it[3], 30)) * 100]; }); t = total(its); } while (t > 4500); var notes = [2000, 5000, 10000].filter(function (n) { return n > t; }), note = Math.random() < 0.7 ? notes[0] : pick(notes); return { kind: 'give', items: its, paid: note, answer: note - t, tray: [100, 200, 500, 1000, 2000, 5000] }; },
  cents: function () { var it = pick(ITEMS.filter(function (x) { return x[2] <= 18; })), pr; do { pr = rint(Math.max(1, it[2]) * 10, Math.min(20, it[3]) * 10) * 10; } while (pr % 100 === 0); return { kind: 'pay', items: [[it, pr]], answer: pr, tray: [10, 20, 50, 100, 200, 500, 1000] }; },
  centschange: function () { var it = pick(ITEMS.filter(function (x) { return x[2] <= 40; })), pr; do { pr = rint(Math.max(2, it[2]) * 10, Math.min(45, it[3]) * 10) * 10; } while (pr % 100 === 0); var note = pr < 2000 ? 2000 : 5000; return { kind: 'give', items: [[it, pr]], paid: note, answer: note - pr, tray: [10, 20, 50, 100, 200, 500, 1000, 2000] }; },
  fewest: function () { var tray = [10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000], a = rint(6, 190) * 100 + pick([0, 0, 50, 20, 70]); return { kind: 'fewest', answer: a, best: greedy(a, tray).length, tray: tray }; },
  budget: function () { var b = pick([5000, 10000]), its, t; do { its = pickItems(3).map(function (it) { return [it, rint(it[2], it[3]) * 100]; }); t = total(its); } while (t >= b - 200); return { kind: 'pad', items: its, budget: b, answer: b - t }; }
};
function names(its) { var n = its.map(function (x) { return x[0][1]; }); return n.length > 1 ? n.slice(0, -1).join(', ') + ' and ' + n[n.length - 1] : n[0]; }
function request(st, T) {
  switch (st.id) {
    case 'count': case 'notes': return 'Here is my money. How much did I give you?';
    case 'pay': case 'cents': return 'Hello! You are buying ' + names(T.items) + '. That is <b>' + fmt(T.answer) + '</b>, please.';
    case 'add': return 'I would like ' + names(T.items) + ', please. How much is that altogether?';
    case 'change': case 'centschange': return 'I would like ' + names(T.items) + ', please. Here is ' + fmt(T.paid) + '.';
    case 'fewest': return 'Pay <b>' + fmt(T.answer) + '</b> with as few notes and coins as you can.';
    case 'budget': return 'You have <b>' + fmt(T.budget) + '</b>. You buy ' + names(T.items) + '. How much money is left?';
  }
  return '';
}
function moneyHtml(d, act, idx) {
  var cls = d >= 1000 ? 'note n' + d : 'coin c' + d, inner = '<b>' + label(d) + '</b>' + (d >= 1000 ? '<i>pretend</i>' : '');
  return act ? '<button class="' + cls + '" data-act="' + act + '" data-v="' + d + '"' + (idx != null ? ' data-i="' + idx + '"' : '') + ' aria-label="' + label(d) + '">' + inner + '</button>' : '<span class="' + cls + '">' + inner + '</span>';
}
function tags(its) { return '<div class="tags">' + its.map(function (x) { return '<span class="tag"><span class="e">' + x[0][0] + '</span><b>' + fmt(x[1]) + '</b></span>'; }).join('') + '</div>'; }
function explain(st, T) {
  var g;
  switch (T.kind) {
    case 'choose': var run = 0; return 'Biggest first, then count on: ' + T.money.slice().sort(desc).map(function (d) { run += d; return fmt(run); }).join(' → ') + '. Altogether <b>' + fmt(T.answer) + '</b>.';
    case 'pay': g = greedy(T.answer, T.tray); return 'One way to pay <b>' + fmt(T.answer) + '</b>: ' + g.map(label).join(' + ') + '.';
    case 'give': g = greedy(T.answer, T.tray).reverse(); var at = T.paid - T.answer, steps = [fmt(at)]; g.forEach(function (d) { at += d; steps.push(fmt(at)); });
      return 'The shopping costs ' + fmt(T.paid - T.answer) + '. Count up to ' + fmt(T.paid) + ': ' + steps.join(' → ') + '. The change is <b>' + fmt(T.answer) + '</b>: ' + g.map(label).join(' + ') + '.';
    case 'fewest': g = greedy(T.answer, T.tray); return 'Biggest first: ' + g.map(label).join(' + ') + ' = ' + fmt(T.answer) + '. That is <b>' + g.length + '</b> notes and coins.';
    case 'pad': var t = total(T.items), add = T.items.map(function (x) { return fmt(x[1]); }).join(' + ') + ' = ' + fmt(t);
      return T.budget ? 'The shopping costs ' + add + '. Then ' + fmt(T.budget) + ' − ' + fmt(t) + ' = <b>' + fmt(T.answer) + '</b> left.' : 'Add the prices: ' + add + '. Altogether <b>' + fmt(T.answer) + '</b>.';
  }
  return '';
}

/* ---------- home ---------- */
VIEWS.home = function () {
  var p = me(), ts = totalStars(p), dec = DECOR.filter(function (d) { return ts >= d[0]; }), nxt = DECOR.filter(function (d) { return ts < d[0]; })[0];
  return bar('Spaza Shop') +
    '<div class="hero"><div class="shopfront">🏪</div><div class="decor">' + (dec.map(function (d) { return d[1]; }).join(' ') || '&nbsp;') + '</div><h1 class="center">Spaza Shop</h1><p class="center">Count, pay and give change with Miss Emma.</p>' +
    '<p class="center small">⭐ ' + ts + ' of ' + STAGES.length * 3 + ' stars · 🧾 ' + p.served + ' customers served' + (nxt ? '<br>' + (nxt[0] - ts) + ' more ⭐ for ' + nxt[2] + ' ' + nxt[1] : '') + '</p></div>' + greeting(p) +
    '<div class="menu">' + STAGES.map(function (s, i) {
      var ok = unlocked(p, i), got = p.st[s.id] || 0;
      return '<button data-act="stage" data-i="' + i + '"' + (ok ? (got ? '' : ' class="yel"') : ' disabled') + '><span class="ic">' + (ok ? s.icon : '🔒') + '</span><span style="flex:1">' + (i + 1) + '. ' + s.title + '<small>Ages ' + s.age + (ok ? '' : ' · earn a star in the stage before') + '</small></span>' + (ok ? stars(got) : '') + '</button>';
    }).join('') +
    '<button data-go="gate" data-ctx=\'{"to":"grown"}\'><span class="ic">⚙️</span><span>Grown-ups<small>Players, unlock every stage.</small></span></button></div>';
};
ACTS.stage = function (t) { var i = +t.getAttribute('data-i'), p = me(); if (!p.les || !p.les[STAGES[i].id]) return stageLesson(i); go('intro', { si: i }); };
function stageLesson(i) {
  var st = STAGES[i], steps = st.lesson.map(function (l, k) { return [l, k === 1 ? sample(st) : '']; });
  startLesson({ title: st.icon + ' ' + st.title, steps: steps, doneLabel: '▶️ Open the shop', onDone: function () { var p = me(); p.les = p.les || {}; p.les[st.id] = today(); save(); startTasks(i); } });
}
ACTS.relesson = function () { stageLesson(ctx.si); };
VIEWS.intro = function (c) {
  var st = STAGES[c.si];
  return bar(st.icon + ' ' + st.title, 'home') + teacher('<p>' + esc(named(talk('start'), me())) + '</p><p class="small">' + esc(st.lesson[1]) + '</p>', 'hello') + sample(st) +
    '<div class="grid2" style="margin-top:12px"><button data-act="relesson">💡 Show me again</button><button class="prim" data-act="begin">▶️ Open the shop</button></div>';
};
function sample(st) {
  var row = function (a) { return '<div class="counter small">' + a.map(function (d) { return moneyHtml(d); }).join('') + '</div>'; };
  switch (st.id) {
    case 'count': return row([500, 200, 100]) + '<p class="center small">R5 → R7 → R8</p>';
    case 'notes': return row([2000, 1000, 200, 100]) + '<p class="center small">R20 → R30 → R32 → R33</p>';
    case 'cents': case 'centschange': return row([10, 20, 50, 100]) + '<p class="center small">10c, 20c and 50c are cents. 100 cents make R1.</p>';
    case 'fewest': return row([2000, 500, 200, 100]) + '<p class="center small">R28 with 4 pieces: R20 + R5 + R2 + R1</p>';
    default: return '';
  }
}
AFTER.intro = function (c) { say(talk('start')); };
ACTS.begin = function () { startTasks(ctx.si); };
function startTasks(s0) { var st = STAGES[s0], ts = []; for (var i = 0; i < PER; i++) ts.push(GEN[st.id]()); go('task', { si: s0, tasks: ts, i: 0, miss: 0, tries: 0, streak: 0, placed: [], v: '', who: pick(PEOPLE), first: true }); }

/* ---------- a customer ---------- */
VIEWS.task = function (c) {
  var st = STAGES[c.si], T = c.tasks[c.i], h = '';
  h += '<div class="row" style="margin:4px 0 8px"><div class="prog" style="flex:5"><i style="width:' + Math.round(100 * c.i / PER) + '%"></i></div><div style="flex:0 0 auto">🧾 ' + (c.i + 1) + '/' + PER + '</div></div>';
  h += '<div class="cust"><span class="who">' + c.who + '</span><div class="bubble">' + request(st, T) + (T.items && T.kind !== 'pad' ? tags(T.items) : '') + '</div></div>';
  var locked = c.show || c.okNow;
  if (T.kind === 'choose') {
    h += '<div class="counter">' + T.money.map(function (d) { return moneyHtml(d); }).join('') + '</div><div class="grid3" style="margin-top:12px">' +
      T.opts.map(function (v) { return '<button class="big opt' + (c.show && v === T.answer ? ' right' : '') + (c.picked === v && v !== T.answer ? ' wrong' : '') + '" data-act="opt" data-v="' + v + '"' + (locked ? ' disabled' : '') + ' style="font-size:26px">' + fmt(v) + '</button>'; }).join('') + '</div>';
  } else if (T.kind === 'pad') {
    h += (T.budget ? '<div class="card flat center" style="padding:8px">You have <b class="big" style="font-size:26px">' + fmt(T.budget) + '</b></div>' : '') + tags(T.items) +
      '<div class="amt big" id="amt">' + (c.v ? 'R' + c.v : 'R ?') + '</div>' + (locked ? '' : padHtml('amt'));
  } else {
    var given = sum(c.placed);
    if (T.kind === 'give') h += '<div class="paid">Paid with ' + moneyHtml(T.paid) + ' <span class="small">Shopping: <b>' + fmt(T.paid - T.answer) + '</b></span></div>';
    h += '<div class="lbl small mut">' + (T.kind === 'give' ? 'Your change (tap to take back):' : 'On the counter (tap to take back):') + '</div><div class="counter" id="counter">' + (c.placed.length ? c.placed.map(function (d, i) { return moneyHtml(d, locked ? '' : 'take', i); }).join('') : '<span class="mut small">Tap money below</span>') + '</div>' +
      '<div class="given"><b>' + (T.kind === 'give' ? 'Change' : 'You gave') + ': ' + fmt(given) + '</b>' + (T.kind === 'fewest' ? ' · ' + c.placed.length + ' piece' + (c.placed.length === 1 ? '' : 's') : '') + '</div>' +
      (locked ? '' : '<div class="tray">' + T.tray.slice().sort(function (a, b) { return a - b; }).map(function (d) { return moneyHtml(d, 'give'); }).join('') + '</div><p><button class="prim wide" data-act="check"' + (c.placed.length ? '' : ' disabled') + '>' + (T.kind === 'give' ? '🤝 Give change' : '💳 Pay') + '</button></p>');
  }
  if (c.msg) h += teacher('<p>' + c.msg + '</p>', (c.okNow ? 'cheer' : 'coach') + ' pop');
  if (c.show) h += '<button class="prim wide" data-act="nextTask">Next customer ▶</button>';
  return bar(st.icon + ' ' + st.title, 'home', '<button data-act="sayTask" aria-label="Read aloud">🗣️</button>') + h;
};
AFTER.task = function (c) { if (c.first) { c.first = false; say(STAGES[c.si].say); } };
ACTS.sayTask = function () { say(STAGES[ctx.si].say); };
ACTS.give = function (t) { var c = ctx; if (c.show || c.okNow) return; if (c.placed.length >= 30) return toast('That is a lot of money! Take some back first.'); c.placed.push(+t.getAttribute('data-v')); c.placed.sort(desc); c.msg = ''; pop(); render(); };
ACTS.take = function (t) { var c = ctx; if (c.show || c.okNow) return; c.placed.splice(+t.getAttribute('data-i'), 1); c.msg = ''; pop(); render(); };
ACTS.opt = function (t) { var c = ctx; if (c.show || c.okNow) return; var v = +t.getAttribute('data-v'); c.picked = v; check(c, v === c.tasks[c.i].answer, true); };
ACTS.check = function () { var c = ctx, T = c.tasks[c.i]; if (c.show || c.okNow) return; var g = sum(c.placed); check(c, g === T.answer && (T.kind !== 'fewest' || c.placed.length <= T.best), false); };
PADS.amt = function (k) {
  var c = ctx; if (screen !== 'task' || c.show || c.okNow) return;
  if (k === '⌫') c.v = c.v.slice(0, -1); else if (k === '✓') { if (c.v !== '') check(c, +c.v * 100 === c.tasks[c.i].answer, false); return; } else if (c.v.length < 4) c.v += k;
  var el = $('#amt'); if (el) el.textContent = c.v ? 'R' + c.v : 'R ?';
};
function onKey(e) {
  if (screen === 'task' && ctx.tasks && ctx.tasks[ctx.i].kind === 'pad' && !ctx.show) { if (/^[0-9]$/.test(e.key)) PADS.amt(e.key); else if (e.key === 'Backspace') { e.preventDefault(); PADS.amt('⌫'); } else if (e.key === 'Enter') PADS.amt('✓'); }
  else if (screen === 'gate') { if (/^[0-9]$/.test(e.key)) PADS.gate(e.key); else if (e.key === 'Backspace') PADS.gate('⌫'); else if (e.key === 'Enter') PADS.gate('✓'); }
}
function check(c, ok, oneTry) {
  var st = STAGES[c.si], T = c.tasks[c.i];
  if (ok) {
    if (c.tries === 0) c.streak++; else c.streak = 0;
    var pr = praise(c, c.tries > 0, null); c.okNow = true; c.msg = esc(pr.text); ding(); say(pr.line); render();
    setTimeout(function () { if (screen === 'task' && ctx === c) nextTask(c); }, 1300); return;
  }
  c.tries++; if (c.tries === 1) c.miss++;
  oops();
  c.streak = 0;
  if (oneTry || c.tries >= 2) { var wl = talk('wrong'), ek = T.kind === 'pad' ? (T.budget ? 'budget' : 'add') : T.kind; c.show = true; c.msg = esc(named(wl, me())) + '</p><p>' + explain(st, T); say([wl, DATA.explain[ek]]); render(); return; }
  var g = sum(c.placed);
  if (T.kind === 'pad') c.msg = T.budget ? 'Not quite. Add up the shopping first, then take it away from ' + fmt(T.budget) + '.' : 'Not quite. Add the prices again: tens first, then ones.';
  else if (T.kind === 'fewest' && g === T.answer) c.msg = 'That is the right amount! But you can do it with <b>' + T.best + '</b> notes and coins. Swap small coins for bigger ones.';
  else c.msg = (T.kind === 'give' ? 'Your change is ' : 'You gave ') + fmt(g) + '. That is <b>' + fmt(Math.abs(T.answer - g)) + ' too ' + (g < T.answer ? 'little' : 'much') + '</b>.' + (g > T.answer ? ' Tap money to take it back.' : '');
  if (T.kind === 'pad') c.v = '';
  var hl = talk('hint'); c.msg = esc(hl) + '</p><p>' + c.msg; say(hl); render();
  var el = $('#counter') || $('#amt'); if (el) el.classList.add('shake');
}
ACTS.nextTask = function () { nextTask(ctx); };
function nextTask(c) {
  var p = me(); p.served++; save();
  c.i++; c.tries = 0; c.placed = []; c.v = ''; c.msg = ''; c.show = false; c.okNow = false; c.picked = null; c.who = pick(PEOPLE);
  if (c.i >= PER) return finishStage(c);
  render();
}
function finishStage(c) {
  var p = me(), st = STAGES[c.si], s = c.miss <= 1 ? 3 : c.miss <= 3 ? 2 : 1, before = totalStars(p);
  if (s > (p.st[st.id] || 0)) p.st[st.id] = s; save();
  var after = totalStars(p), newDec = DECOR.filter(function (d) { return before < d[0] && after >= d[0]; });
  setMemo(p, 'Last time we worked on ' + st.memo + (c.miss >= 3 ? ', and some of it was tricky.' : ', and you did really well.'), c.miss >= 3); save();
  var rk = reflectKind((PER - c.miss) / PER);
  go('stageDone', { si: c.si, stars: s, miss: c.miss, dec: newDec, rk: rk });
  say(['Stage complete!', talk(rk)]); if (s === 3 || newDec.length) { fanfare(); confetti(26, ['🪙', '💵', '⭐', '🎉']); } else ding();
}
VIEWS.stageDone = function (c) {
  var p = me(), st = STAGES[c.si], nx = c.si + 1 < STAGES.length && unlocked(p, c.si + 1) ? c.si + 1 : -1;
  return bar('Stage complete', 'home') + teacher('<p>' + esc(named(TALK[c.rk][0], p, true)) + '</p>' + (c.miss >= 3 ? '<p>' + esc(st.lesson[1]) + '</p>' : ''), 'cheer') + '<div class="card center pop"><div style="font-size:44px">' + stars(c.stars) + '</div><h2 style="margin-top:6px">' + st.icon + ' ' + st.title + '</h2>' +
    '<p>' + (PER - c.miss) + ' of ' + PER + ' customers right first time.</p>' + (c.dec.length ? '<p><b>Your shop gets ' + c.dec.map(function (d) { return d[2] + ' ' + d[1]; }).join(' and ') + '!</b></p>' : '') + '</div>' +
    '<div class="grid2"><button class="yel" data-act="stage" data-i="' + c.si + '">🔁 Play again</button>' + (nx >= 0 ? '<button class="prim" data-act="stage" data-i="' + nx + '">Next: ' + STAGES[nx].icon + ' ' + STAGES[nx].title + '</button>' : '<button data-go="home">🏪 Shop</button>') + '</div>' +
    '<p><button class="wide" data-go="home">🏪 Back to the shop</button></p>';
};

/* ---------- grown-ups ---------- */
function grownExtra() {
  var p = me(); if (!p) return '';
  return '<div class="card"><h3>Stages</h3><p class="small">Stages open one by one: a star in one stage opens the next. You can open them all for ' + esc(p.name) + '.</p><button data-act="allStages">' + (p.all ? '🔓 All stages open (tap to lock again)' : '🔒 Open every stage') + '</button>' +
    '<p class="small mut" style="margin-top:12px">The money in the game is pretend money, drawn simply, in South African rand: coins 10c, 20c, 50c, R1, R2, R5 and notes R10, R20, R50, R100, R200. Amounts use a decimal comma (R4,50). Every wrong answer gets a second try with a hint; after that the game shows one way to solve it (counting on, counting up for change, biggest coin first).</p></div>';
}
ACTS.allStages = function () { var p = me(); p.all = !p.all; save(); render(); };

if (TEST) window.__g = { ctx: function () { return ctx; }, DB: DB, greedy: greedy, fmt: fmt, GEN: GEN };
render();
