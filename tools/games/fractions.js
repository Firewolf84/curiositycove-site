/* ---------- Fraction Feast ---------- */
var STAGES = DATA.stages, PER = 8;
var CORAL = '#F58E7C', CRUST = '#E3B26B', INKC = '#3A2942', SAGE = '#8EB599';
function newPlayer() { return { st: {}, les: {}, done: 0 }; }
function gcd(a, b) { return b ? gcd(b, a % b) : a; }
var DEN = { 2: 'half', 3: 'third', 4: 'quarter', 5: 'fifth', 6: 'sixth', 7: 'seventh', 8: 'eighth', 9: 'ninth', 10: 'tenth', 12: 'twelfth' };
var DENS = { 2: 'halves', 3: 'thirds', 4: 'quarters', 5: 'fifths', 6: 'sixths', 7: 'sevenths', 8: 'eighths', 9: 'ninths', 10: 'tenths', 12: 'twelfths' };
var NUMW = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
function fw(n, d) { return (NUMW[n] || n) + ' ' + (n === 1 ? DEN[d] : DENS[d]); }
/* a fraction as text "3/4" or "1 3/4"; shown stacked */
function fr(n, d) { return n + '/' + d; }
function frH(s) {
  var m = String(s).match(/^(?:(\d+) )?(\d+)\/(\d+)$/);
  if (!m) return esc(s);
  return (m[1] ? '<span class="whole">' + m[1] + '</span>' : '') + '<span class="fr" aria-label="' + esc(m[1] ? m[1] + ' and ' + fw(+m[2], +m[3]) : fw(+m[2], +m[3])) + '"><b>' + m[2] + '</b><b>' + m[3] + '</b></span>';
}
function fval(s) { var m = String(s).match(/^(?:(\d+) )?(\d+)\/(\d+)$/); return m ? (+m[1] || 0) + +m[2] / +m[3] : +s; }
function uniq(right, cands, maker, proper) {
  var o = [right], vs = [fval(right)], tries = 0;
  var ok = function (x) { if (!x || o.indexOf(x) >= 0 || /\/0$|^0\/|NaN|undefined/.test(x)) return false; var v = fval(x); if (isNaN(v) || v <= 0) return false; if (proper && v >= 1) return false; for (var i = 0; i < vs.length; i++) if (Math.abs(vs[i] - v) < 1e-9) return false; return true; };
  shuffle(cands).forEach(function (x) { if (o.length < 3 && ok(x)) { o.push(x); vs.push(fval(x)); } });
  while (o.length < 3 && tries++ < 200) { var x = maker(); if (ok(x)) { o.push(x); vs.push(fval(x)); } }
  return shuffle(o);
}

/* ---------- pictures ---------- */
function pizza(n, shaded, size, tap) {
  size = size || 200; var c = 100, r = 88, b = '<circle cx="100" cy="100" r="96" fill="' + CRUST + '" stroke="' + INKC + '" stroke-width="4"/>';
  for (var i = 0; i < n; i++) {
    var on = shaded.indexOf(i) >= 0, a0 = i * 2 * Math.PI / n - Math.PI / 2, a1 = (i + 1) * 2 * Math.PI / n - Math.PI / 2, big = 2 * Math.PI / n > Math.PI ? 1 : 0;
    var path = n === 1 ? '<circle cx="100" cy="100" r="' + r + '"' : '<path d="M100 100 L' + (c + r * Math.cos(a0)).toFixed(1) + ' ' + (c + r * Math.sin(a0)).toFixed(1) + ' A' + r + ' ' + r + ' 0 ' + big + ' 1 ' + (c + r * Math.cos(a1)).toFixed(1) + ' ' + (c + r * Math.sin(a1)).toFixed(1) + ' Z"';
    b += path + ' fill="' + (on ? CORAL : '#FFF8EC') + '" stroke="' + INKC + '" stroke-width="3"' + (tap ? ' class="tap" data-act="part" data-k="' + i + '"' : '') + '/>';
    if (on) { var am = (a0 + a1) / 2; b += '<circle cx="' + (c + r * 0.55 * Math.cos(am)).toFixed(1) + '" cy="' + (c + r * 0.55 * Math.sin(am)).toFixed(1) + '" r="' + (n > 8 ? 4 : 6) + '" fill="#C2453A" pointer-events="none"/>'; }
  }
  return '<svg class="pic" role="img" aria-label="A pizza cut into ' + n + ' equal slices, ' + shaded.length + ' with topping" width="' + size + '" height="' + size + '" viewBox="0 0 200 200">' + b + '</svg>';
}
function choc(n, shaded, w, tap, col) {
  w = w || 280; var h = 64, pw = (w - 8) / n, b = '';
  for (var i = 0; i < n; i++) b += '<rect x="' + (4 + i * pw).toFixed(1) + '" y="4" width="' + pw.toFixed(1) + '" height="' + (h - 8) + '" rx="6" fill="' + (shaded.indexOf(i) >= 0 ? (col || '#8B5A3C') : '#F3E3D3') + '" stroke="' + INKC + '" stroke-width="3"' + (tap ? ' class="tap" data-act="part" data-k="' + i + '"' : '') + '/>';
  return '<svg class="pic" role="img" aria-label="A bar cut into ' + n + ' equal pieces, ' + shaded.length + ' coloured" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '">' + b + '</svg>';
}
function range(k) { var a = []; for (var i = 0; i < k; i++) a.push(i); return a; }
function sweets(total, groups, ring) {
  var per = total / groups, rows = '';
  for (var g = 0; g < groups; g++) { var row = ''; for (var i = 0; i < per; i++) row += '🍬'; rows += '<div class="grp' + (ring && ring.indexOf(g) >= 0 ? ' on' : '') + '">' + row + '</div>'; }
  return '<div class="sweets">' + rows + '</div>';
}

/* ---------- tasks ---------- */
var GEN = {
  halves: function (i) {
    var n = pick([2, 4, 4]), k = n === 2 ? 1 : rint(1, 3), shape = pick(['pizza', 'choc']);
    if (i % 3 === 2) return { kind: 'shade', n: n, k: k, shape: shape, text: fr(k, n) };
    var right = fr(k, n);
    return { kind: 'pick', ask: 'name', n: n, k: k, shape: shape, answer: right, opts: uniq(right, [fr(n - k, n), fr(1, 2), fr(1, 4), fr(3, 4), fr(k, n === 2 ? 4 : 3), fr(1, 3)], function () { return fr(rint(1, 3), pick([3, 4, 5])); }, true) };
  },
  name: function (i) {
    var n = rint(3, 10), k = rint(1, n - 1), shape = pick(['pizza', 'choc']);
    if (i % 3 === 2) return { kind: 'shade', n: n, k: k, shape: shape, text: fr(k, n) };
    var right = fr(k, n);
    return { kind: 'pick', ask: 'name', n: n, k: k, shape: shape, answer: right, opts: uniq(right, [fr(n - k, n), fr(k, n - k), fr(k, n + 1), fr(k + 1, n), fr(Math.max(1, k - 1), n)], function () { return fr(rint(1, n - 1), n); }, true) };
  },
  of: function (i) {
    var d = pick([2, 3, 4, 5, 10]), per = d === 10 ? rint(1, 3) : rint(2, 6), total = d * per, k = i < 4 ? 1 : rint(1, d - 1), right = String(per * k);
    return { kind: 'pick', ask: 'of', n: d, k: k, total: total, answer: right, opts: uniq(right, [String(per), String(total - per * k), String(total / 2), String(per * k + d), String(Math.max(1, per * k - 1))], function () { return String(rint(1, total)); }) };
  },
  compare: function (i) {
    var d, a, b, n, m;
    if (i % 3 === 2) { n = rint(1, 3); d = n + rint(1, 3); m = 2; return { kind: 'pick', ask: 'compare', L: [n, d], R: [n * m, d * m], answer: 'They are equal', opts: [fr(n, d), fr(n * m, d * m), 'They are equal'] }; }
    if (i % 2) { n = rint(1, 3); a = n + rint(1, 4); b = a + rint(1, 4); if (b > 12) b = 12; var big = fr(n, a); return { kind: 'pick', ask: 'compare', L: [n, a], R: [n, b], answer: big, opts: shuffle([fr(n, a), fr(n, b)]).concat(['They are equal']) }; }
    d = rint(4, 10); a = rint(1, d - 2); b = rint(a + 1, d - 1); var L = [a, d], R = [b, d]; if (Math.random() < 0.5) { var t = L; L = R; R = t; }
    return { kind: 'pick', ask: 'compare', L: L, R: R, answer: fr(b, d), opts: [fr(L[0], L[1]), fr(R[0], R[1]), 'They are equal'] };
  },
  equiv: function (i) {
    var d = rint(2, 6), n = rint(1, d - 1), g = gcd(n, d); n /= g; d /= g; var m = d * 2 <= 12 ? rint(2, Math.floor(12 / d)) : 2, right = String(n * m);
    return { kind: 'pick', ask: 'equiv', n: n, d: d, m: m, answer: right, opts: uniq(right, [String(n + m), String(n * m + 1), String(d * m - n * m), String(n * (m + 1))], function () { return String(rint(1, d * m - 1)); }) };
  },
  add: function (i) {
    var d = rint(4, 10), sub = i % 2 === 1, a, b, right;
    if (sub) { a = rint(2, d - 1); b = rint(1, a - 1); right = fr(a - b, d); return { kind: 'pick', ask: 'sub', a: a, b: b, d: d, answer: right, opts: uniq(right, [fr(a - b, 0), fr(a + b, d), fr(a - b, d * 2), fr(Math.max(1, a - b - 1), d)].filter(function (x) { return !/\/0$/.test(x); }), function () { return fr(rint(1, d - 1), d); }) }; }
    a = rint(1, d - 2); b = rint(1, d - a - 1 || 1); right = fr(a + b, d);
    return { kind: 'pick', ask: 'add', a: a, b: b, d: d, answer: right, opts: uniq(right, [fr(a + b, d + d), fr(a * b, d), fr(a + b + 1, d), fr(a + b, d + 1)].filter(function (x) { var p = x.split('/'); return +p[0] > 0 && +p[0] <= +p[1]; }), function () { return fr(rint(1, d), d); }) };
  },
  mixed: function (i) {
    var d = pick([2, 3, 4, 5, 6]), w = rint(1, 3), r = rint(1, d - 1); while (gcd(r, d) > 1) r = rint(1, d - 1); var imp = fr(w * d + r, d), mix = w + ' ' + fr(r, d);
    if (i % 2) return { kind: 'pick', ask: 'toMixed', d: d, w: w, r: r, q: imp, answer: mix, opts: uniq(mix, [(w + 1) + ' ' + fr(r, d), w + ' ' + fr(d - r, d), r + ' ' + fr(w, d), w + ' ' + fr(r, d + 1)], function () { return rint(1, 3) + ' ' + fr(rint(1, d - 1), d); }) };
    return { kind: 'pick', ask: 'toImproper', d: d, w: w, r: r, q: mix, answer: imp, opts: uniq(imp, [fr(w + r, d), fr(w * r + d, d), fr(w * d - r, d), fr(w * d + r, d * w)], function () { return fr(rint(d + 1, 4 * d), d); }) };
  },
  unlike: function (i) {
    var d1 = pick([2, 3, 4, 5]), m = d1 <= 4 ? pick([2, 3]) : 2, d2 = d1 * m; if (d2 > 12) { m = 2; d2 = d1 * 2; }
    var a = rint(1, d1 - 1); while (gcd(a, d1) > 1) a = rint(1, d1 - 1); var maxB = d2 - a * m - 1, b = Math.max(1, rint(1, Math.max(1, maxB))), right = fr(a * m + b, d2);
    return { kind: 'pick', ask: 'unlike', a: a, d1: d1, b: b, d2: d2, m: m, answer: right, opts: uniq(right, [fr(a + b, d1 + d2), fr(a + b, d2), fr(a * m + b, d1 + d2), fr(a * m + b + 1, d2)], function () { return fr(rint(1, d2), d2); }) };
  }
};
function makeTasks(id) { var out = [], seen = {}; for (var i = 0, g = 0; out.length < PER && g < 200; g++) { var t = GEN[id](out.length); var k = JSON.stringify(t.answer || t.text) + (t.n || '') + (t.k || '') + (t.ask || t.kind) + JSON.stringify(t.L || t.q || t.a || ''); if (seen[k] && g < 150) continue; seen[k] = 1; out.push(t); } return out; }

/* ---------- home ---------- */
VIEWS.home = function () {
  var p = me(), total = 0; STAGES.forEach(function (s) { total += p.st[s.id] || 0; });
  return bar('Fraction Feast') + '<div class="hero"><h1>🍕 Fraction Feast</h1><p>Share pizzas, chocolate and sweets fairly, and learn fractions with Miss Emma.</p><p class="small">⭐ ' + total + ' of ' + STAGES.length * 3 + ' stars</p></div>' + greeting(p) +
    '<div class="menu">' + STAGES.map(function (s, i) { var got = p.st[s.id] || 0; return '<button data-act="stage" data-i="' + i + '"' + (got ? '' : ' class="yel"') + '><span class="ic">' + s.icon + '</span><span style="flex:1">' + (i + 1) + '. ' + s.title + '<small>Ages ' + s.age + '</small></span>' + stars(got) + '</button>'; }).join('') +
    '<button data-go="gate" data-ctx=\'{"to":"grown"}\'><span class="ic">⚙️</span><span>Grown-ups<small>Players, how it works.</small></span></button></div>';
};
function lessonVisual(st, k) {
  var id = st.id;
  if (id === 'halves') return [pizza(2, [0], 170), pizza(4, [0], 170), pizza(4, [0, 1, 2], 170), choc(4, [0], 260)][Math.min(k, 3)];
  if (id === 'name') return [choc(5, [0, 1], 280), '<div class="eq">' + frH('2/5') + '</div>' + choc(5, [0, 1], 280), pizza(8, [0, 1, 2], 170)][Math.min(k, 2)];
  if (id === 'of') return [sweets(12, 3), sweets(12, 3, [0]), sweets(12, 3, [0, 1])][Math.min(k, 2)];
  if (id === 'compare') return [choc(6, [0, 1], 260) + choc(6, [0, 1, 2, 3], 260), choc(3, [0], 260, false, SAGE) + choc(6, [0], 260, false, SAGE), choc(2, [0], 260) + choc(4, [0, 1], 260)][Math.min(k, 2)];
  if (id === 'equiv') return [choc(2, [0], 260) + choc(4, [0, 1], 260), choc(3, [0], 260) + choc(6, [0, 1], 260), '<div class="eq">' + frH('1/3') + ' = ' + frH('2/6') + '</div>'][Math.min(k, 2)];
  if (id === 'add') return [choc(7, [0, 1], 280), choc(7, [0, 1, 2, 3, 4], 280), '<div class="eq">' + frH('5/7') + ' − ' + frH('2/7') + ' = ' + frH('3/7') + '</div>'][Math.min(k, 2)];
  if (id === 'mixed') return [choc(4, [0, 1, 2, 3], 220) + choc(4, [0, 1, 2], 220), '<div class="eq">' + frH('7/4') + ' = ' + frH('1 3/4') + '</div>', '<div class="eq">' + frH('2 1/3') + ' = ' + frH('7/3') + '</div>'][Math.min(k, 2)];
  return [choc(2, [0], 260) + choc(4, [0], 260, false, SAGE), choc(4, [0, 1], 260) + choc(4, [2], 260, false, SAGE), '<div class="eq">' + frH('1/2') + ' + ' + frH('1/4') + ' = ' + frH('2/4') + ' + ' + frH('1/4') + ' = ' + frH('3/4') + '</div>'][Math.min(k, 2)];
}
ACTS.stage = function (t) { var i = +t.getAttribute('data-i'), p = me(); if (!p.les[STAGES[i].id]) return stageLesson(i); go('intro', { si: i }); };
function stageLesson(i) {
  var st = STAGES[i];
  startLesson({ title: st.icon + ' ' + st.title, steps: st.lesson.map(function (l, k) { return [l, '<div class="center">' + lessonVisual(st, k) + '</div>']; }), doneLabel: "▶️ Let's start", onDone: function () { var p = me(); p.les[st.id] = today(); save(); startStage(i); } });
}
VIEWS.intro = function (c) {
  var st = STAGES[c.si];
  return bar(st.icon + ' ' + st.title, 'home') + teacher('<p>' + esc(named(talk('start'), me())) + '</p><p class="small">' + esc(st.lesson[1]) + '</p>', 'hello') + '<div class="center">' + lessonVisual(st, 1) + '</div>' +
    '<div class="grid2" style="margin-top:12px"><button data-act="relesson">💡 Show me again</button><button class="prim" data-act="begin">▶️ Start</button></div>';
};
AFTER.intro = function () { say(talk('start')); };
ACTS.relesson = function () { stageLesson(ctx.si); };
ACTS.begin = function () { startStage(ctx.si); };
function startStage(i) { go('task', { si: i, tasks: makeTasks(STAGES[i].id), i: 0, miss: 0, tries: 0, streak: 0, first: true, sel: [] }); }

/* ---------- one question ---------- */
function qText(T) {
  if (T.kind === 'shade') return 'Colour <b class="target">' + frH(T.text) + '</b> of the ' + (T.shape === 'pizza' ? 'pizza' : 'chocolate bar') + '. Tap the pieces.';
  if (T.ask === 'name') return 'What fraction of the ' + (T.shape === 'pizza' ? 'pizza has topping' : 'chocolate bar is dark') + '?';
  if (T.ask === 'of') return 'There are ' + T.total + ' sweets. How many is ' + frH(fr(T.k, T.n)) + ' of them?';
  if (T.ask === 'compare') return 'Which fraction is bigger?';
  if (T.ask === 'equiv') return 'Fill the gap: ' + frH(fr(T.n, T.d)) + ' = <span class="fr"><b>?</b><b>' + (T.d * T.m) + '</b></span>';
  if (T.ask === 'add') return 'Work it out: ' + frH(fr(T.a, T.d)) + ' + ' + frH(fr(T.b, T.d)) + ' = ?';
  if (T.ask === 'sub') return 'Work it out: ' + frH(fr(T.a, T.d)) + ' − ' + frH(fr(T.b, T.d)) + ' = ?';
  if (T.ask === 'toMixed') return 'Write ' + frH(T.q) + ' as a mixed number.';
  if (T.ask === 'toImproper') return 'Write ' + frH(T.q) + ' as an improper fraction.';
  return 'Work it out: ' + frH(fr(T.a, T.d1)) + ' + ' + frH(fr(T.b, T.d2)) + ' = ?';
}
function qPic(T, c) {
  if (T.kind === 'shade') return T.shape === 'pizza' ? pizza(T.n, c.sel, 220, !c.show && !c.okNow) : choc(T.n, c.sel, 290, !c.show && !c.okNow);
  if (T.ask === 'name') return T.shape === 'pizza' ? pizza(T.n, range(T.k), 210) : choc(T.n, range(T.k), 290);
  if (T.ask === 'of') return sweets(T.total, T.n, c.show ? range(T.k) : null);
  if (T.ask === 'compare') return '<div class="cmp">' + choc(T.L[1], range(T.L[0]), 260) + choc(T.R[1], range(T.R[0]), 260, false, SAGE) + '</div>';
  if (T.ask === 'equiv') return choc(T.d, range(T.n), 260) + choc(T.d * T.m, c.show ? range(T.n * T.m) : [], 260, false, SAGE);
  if (T.ask === 'add') return choc(T.d, range(T.a + (c.show ? T.b : 0)), 280);
  if (T.ask === 'sub') return choc(T.d, range(T.a - (c.show ? T.b : 0)), 280);
  if (T.ask === 'toMixed' || T.ask === 'toImproper') { var h = ''; for (var w = 0; w < T.w; w++) h += choc(T.d, range(T.d), 200); return h + choc(T.d, range(T.r), 200); }
  return choc(T.d2, range(T.a * T.m), 260) + choc(T.d2, range(T.b), 260, false, SAGE);
}
VIEWS.task = function (c) {
  var st = STAGES[c.si], T = c.tasks[c.i], locked = c.show || c.okNow;
  var h = '<div class="row" style="margin:4px 0 8px"><div class="prog" style="flex:5"><i style="width:' + Math.round(100 * c.i / PER) + '%"></i></div><div style="flex:0 0 auto">' + (c.i + 1) + '/' + PER + '</div></div>';
  h += '<div class="card center"><p class="q">' + qText(T) + '</p>' + qPic(T, c) + '</div>';
  if (T.kind === 'shade') h += locked ? '' : '<p class="small center">' + c.sel.length + ' of ' + T.n + ' pieces coloured</p><p><button class="prim wide" data-act="checkShade">✓ Check</button></p>';
  else h += '<div class="opts">' + T.opts.map(function (o) { return '<button class="opt' + (c.show && o === T.answer ? ' right' : '') + (c.picked === o && o !== T.answer ? ' wrong' : '') + '" data-act="opt" data-v="' + esc(o) + '"' + (locked ? ' disabled' : '') + '>' + frH(o) + '</button>'; }).join('') + '</div>';
  if (c.msg) h += teacher('<p>' + c.msg + '</p>', (c.okNow ? 'cheer' : 'coach') + ' pop');
  if (c.show) h += '<button class="prim wide" data-act="nextTask">Next ▶</button>';
  return bar(st.icon + ' ' + st.title, 'home') + h;
};
AFTER.task = function (c) { if (c.first) { c.first = false; say(DATA.ask[c.tasks[0].kind === 'shade' ? 'shade' : c.tasks[0].ask]); } };
ACTS.part = function (t) { var c = ctx, k = +t.getAttribute('data-k'); if (c.show || c.okNow) return; var j = c.sel.indexOf(k); if (j >= 0) c.sel.splice(j, 1); else c.sel.push(k); c.msg = ''; pop(); render(); };
ACTS.checkShade = function () { var c = ctx, T = c.tasks[c.i]; if (c.show || c.okNow) return; check(c, c.sel.length === T.k, false); };
ACTS.opt = function (t) { var c = ctx, T = c.tasks[c.i], v = t.getAttribute('data-v'); if (c.show || c.okNow) return; c.picked = v; check(c, v === T.answer, true); };
function explainTask(T) {
  if (T.kind === 'shade') return 'The bottom number, ' + T.n + ', tells us there are ' + T.n + ' equal pieces. The top number tells us to colour ' + T.k + ' of them: <b>' + frH(T.text) + '</b>.';
  if (T.ask === 'name') return 'There are ' + T.n + ' equal pieces, so the bottom number is ' + T.n + '. ' + T.k + ' ' + (T.k === 1 ? 'piece is' : 'pieces are') + ' coloured, so the top number is ' + T.k + ': <b>' + frH(T.answer) + '</b>.';
  if (T.ask === 'of') return 'Share ' + T.total + ' into ' + T.n + ' equal groups: ' + T.total + ' ÷ ' + T.n + ' = ' + (T.total / T.n) + ' in each group. ' + (T.k === 1 ? 'One group is ' : T.k + ' groups are ' + T.k + ' × ' + (T.total / T.n) + ' = ') + '<b>' + T.answer + '</b>.';
  if (T.ask === 'compare') {
    if (T.answer === 'They are equal') return 'Look at the bars: the same amount is coloured. ' + frH(fr(T.L[0], T.L[1])) + ' and ' + frH(fr(T.R[0], T.R[1])) + ' are <b>equal</b> (equivalent fractions).';
    if (T.L[1] === T.R[1]) return 'The pieces are the same size, so more pieces means more: <b>' + frH(T.answer) + '</b> is bigger.';
    return 'The top numbers are the same. Fewer pieces means each piece is bigger, so <b>' + frH(T.answer) + '</b> is bigger.';
  }
  if (T.ask === 'equiv') return 'The bottom number was multiplied by ' + T.m + ' (' + T.d + ' × ' + T.m + ' = ' + (T.d * T.m) + '). Do the same to the top: ' + T.n + ' × ' + T.m + ' = <b>' + T.answer + '</b>.';
  if (T.ask === 'add') return 'The pieces are the same size (' + DENS[T.d] + '), so add the top numbers: ' + T.a + ' + ' + T.b + ' = ' + (T.a + T.b) + '. The bottom number stays ' + T.d + ': <b>' + frH(T.answer) + '</b>.';
  if (T.ask === 'sub') return 'The pieces are the same size (' + DENS[T.d] + '), so take away the top numbers: ' + T.a + ' − ' + T.b + ' = ' + (T.a - T.b) + '. The bottom number stays ' + T.d + ': <b>' + frH(T.answer) + '</b>.';
  if (T.ask === 'toMixed') return (T.w * T.d + T.r) + ' ÷ ' + T.d + ' = ' + T.w + ' remainder ' + T.r + '. That is ' + T.w + ' whole and ' + T.r + ' left over: <b>' + frH(T.answer) + '</b>.';
  if (T.ask === 'toImproper') return T.w + ' whole is ' + T.w + ' × ' + T.d + ' = ' + (T.w * T.d) + ' ' + DENS[T.d] + '. Add the ' + T.r + ' more: ' + (T.w * T.d) + ' + ' + T.r + ' = ' + (T.w * T.d + T.r) + '. So it is <b>' + frH(T.answer) + '</b>.';
  return 'Make the bottom numbers the same first: ' + frH(fr(T.a, T.d1)) + ' = ' + frH(fr(T.a * T.m, T.d2)) + ' (× ' + T.m + ' top and bottom). Then add: ' + frH(fr(T.a * T.m, T.d2)) + ' + ' + frH(fr(T.b, T.d2)) + ' = <b>' + frH(T.answer) + '</b>.';
}
function explainKey(T) { return T.kind === 'shade' ? 'shade' : T.ask === 'sub' ? 'add' : (T.ask === 'toMixed' || T.ask === 'toImproper') ? 'mixed' : T.ask; }
function check(c, ok, oneTry) {
  var T = c.tasks[c.i];
  if (ok) {
    if (c.tries === 0) c.streak++; else c.streak = 0;
    var pr = praise(c, c.tries > 0, null); c.okNow = true; c.msg = esc(pr.text); ding(); say(pr.line); render();
    setTimeout(function () { if (screen === 'task' && ctx === c) nextTask(c); }, 1400); return;
  }
  c.tries++; if (c.tries === 1) c.miss++; c.streak = 0; oops();
  if (oneTry || c.tries >= 2) { var wl = talk('wrong'); c.show = true; if (T.kind === 'shade') c.sel = range(T.k); c.msg = esc(named(wl, me())) + '</p><p>' + explainTask(T); say([wl, DATA.explain[explainKey(T)]]); render(); return; }
  var hl = talk('hint'); c.msg = esc(hl) + '</p><p>' + (T.kind === 'shade' ? 'You coloured ' + c.sel.length + '. The top number says how many to colour.' : ''); say(hl); render();
}
ACTS.nextTask = function () { nextTask(ctx); };
function nextTask(c) { c.i++; c.tries = 0; c.msg = ''; c.show = false; c.okNow = false; c.picked = null; c.sel = []; if (c.i >= PER) return finishStage(c); render(); var T = c.tasks[c.i]; setTimeout(function () { if (screen === 'task' && ctx === c) say(DATA.ask[T.kind === 'shade' ? 'shade' : T.ask]); }, 200); }
function finishStage(c) {
  var p = me(), st = STAGES[c.si], s = c.miss <= 1 ? 3 : c.miss <= 3 ? 2 : 1;
  if (s > (p.st[st.id] || 0)) p.st[st.id] = s; p.done++;
  setMemo(p, 'Last time we worked on ' + st.memo + (c.miss >= 3 ? ', and some were tricky.' : ', and you did really well.'), c.miss >= 3); save();
  var rk = reflectKind((PER - c.miss) / PER);
  go('stageDone', { si: c.si, stars: s, miss: c.miss, rk: rk }); say(['Stage complete!', talk(rk)]);
  if (s === 3) { fanfare(); confetti(24, ['🍕', '⭐', '🍫', '🎉']); } else ding();
}
VIEWS.stageDone = function (c) {
  var p = me(), st = STAGES[c.si], nx = STAGES[c.si + 1];
  return bar('Stage complete', 'home') + teacher('<p>' + esc(named(TALK[c.rk][0], p, true)) + '</p>' + (c.miss >= 3 ? '<p>' + esc(st.lesson[1]) + '</p>' : ''), 'cheer') +
    '<div class="card center pop"><div style="font-size:44px">' + stars(c.stars) + '</div><h2>' + st.icon + ' ' + st.title + '</h2><p>' + (PER - c.miss) + ' of ' + PER + ' right first time.</p></div>' +
    (nx ? '<div class="grid2"><button class="yel" data-act="stage" data-i="' + c.si + '">🔁 Again</button><button class="prim" data-act="stage" data-i="' + (c.si + 1) + '">Next: ' + nx.icon + ' ' + nx.title + '</button></div>' : '<p><button class="yel wide" data-act="stage" data-i="' + c.si + '">🔁 Again</button></p>') + '<p><button class="wide" data-go="home">🏠 Menu</button></p>';
};
function onKey(e) {
  if (screen === 'task' && !ctx.show && !ctx.okNow && /^[1-3]$/.test(e.key)) { var b = document.querySelectorAll('[data-act=opt]')[+e.key - 1]; if (b) ACTS.opt(b); }
  else if (screen === 'task' && ctx.show && e.key === 'Enter') ACTS.nextTask();
  else if (screen === 'gate') { if (/^[0-9]$/.test(e.key)) PADS.gate(e.key); else if (e.key === 'Backspace') PADS.gate('⌫'); else if (e.key === 'Enter') PADS.gate('✓'); }
}
function grownExtra() {
  return '<div class="card"><h3>How it works</h3><p class="small">Eight stages, from halves and quarters to adding fractions with different denominators. Each stage starts with a short lesson from Miss Emma, using pizzas, chocolate bars and sweets. Younger stages mix naming fractions with colouring them in; later stages work with numbers and bar models. A wrong answer gets a hint and a second try where possible, then Miss Emma explains it step by step.</p></div>';
}
if (TEST) window.__g = { ctx: function () { return ctx; }, DB: DB, GEN: GEN, makeTasks: makeTasks };
render();
