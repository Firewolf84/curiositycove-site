/* ---------- Clock Cove ---------- */
var STAGES = DATA.stages, PER = 8;
function newPlayer() { return { st: {}, les: {}, done: 0 }; }
function pad2(n) { return ('0' + n).slice(-2); }
function h12(H) { var h = H % 12; return h === 0 ? 12 : h; }
function nextH(h) { return h % 12 + 1; }
function words(h, m) {
  if (m === 0) return h + " o'clock";
  if (m === 30) return 'half past ' + h;
  if (m === 15) return 'quarter past ' + h;
  if (m === 45) return 'quarter to ' + nextH(h);
  if (m < 30) return m + (m % 5 ? (m === 1 ? ' minute' : ' minutes') : '') + ' past ' + h;
  var r = 60 - m; return r + (r % 5 ? (r === 1 ? ' minute' : ' minutes') : '') + ' to ' + nextH(h);
}
function dig(h, m) { return h + ':' + pad2(m); }
function d24(H, m) { return pad2(H) + ':' + pad2(m); }
function period(H) { return H < 12 ? 'in the morning' : H < 18 ? 'in the afternoon' : 'in the evening'; }
function dayIcon(H) { return H >= 6 && H < 18 ? '☀️' : '🌙'; }
function dur(min) { var h = Math.floor(min / 60), m = min % 60; return (h ? h + (h === 1 ? ' hour' : ' hours') : '') + (h && m ? ' ' : '') + (m || !h ? m + (m === 1 ? ' minute' : ' minutes') : ''); }

/* ---------- the clock face ---------- */
function clockSvg(h, m, size, label) {
  size = size || 230; var c = 120, b = '<circle cx="120" cy="120" r="112" fill="#fff" stroke="#1d1a2e" stroke-width="6"/>';
  for (var i = 0; i < 60; i++) { var a = i * Math.PI / 30, r1 = i % 5 ? 100 : 94; b += '<line x1="' + (c + r1 * Math.sin(a)).toFixed(1) + '" y1="' + (c - r1 * Math.cos(a)).toFixed(1) + '" x2="' + (c + 106 * Math.sin(a)).toFixed(1) + '" y2="' + (c - 106 * Math.cos(a)).toFixed(1) + '" stroke="#1d1a2e" stroke-width="' + (i % 5 ? 1.5 : 3) + '"/>'; }
  for (var n = 1; n <= 12; n++) { var an = n * Math.PI / 6; b += '<text x="' + (c + 78 * Math.sin(an)).toFixed(1) + '" y="' + (c - 78 * Math.cos(an) + 8).toFixed(1) + '" text-anchor="middle" font-family="Baloo 2, Nunito, sans-serif" font-weight="800" font-size="24" fill="#1d1a2e">' + n + '</text>'; }
  var ha = ((h % 12) + m / 60) * Math.PI / 6, ma = m * Math.PI / 30;
  b += '<line x1="120" y1="120" x2="' + (c + 52 * Math.sin(ha)).toFixed(1) + '" y2="' + (c - 52 * Math.cos(ha)).toFixed(1) + '" stroke="#ff7a1a" stroke-width="10" stroke-linecap="round"/>';
  b += '<line x1="120" y1="120" x2="' + (c + 86 * Math.sin(ma)).toFixed(1) + '" y2="' + (c - 86 * Math.cos(ma)).toFixed(1) + '" stroke="#2f5bea" stroke-width="6" stroke-linecap="round"/>';
  b += '<circle cx="120" cy="120" r="8" fill="#1d1a2e"/>';
  return '<svg class="clock" role="img" aria-label="' + esc(label || 'A clock') + '" width="' + size + '" height="' + size + '" viewBox="0 0 240 240">' + b + '</svg>';
}
function legend() { return '<p class="small legend"><span class="hh">short hand: hour</span> · <span class="mh">long hand: minutes</span></p>'; }

/* ---------- tasks ---------- */
function minsFor(id) { return id === 'oclock' ? [0] : id === 'half' ? [0, 30, 30, 30] : id === 'quarter' ? [0, 15, 30, 45, 15, 45] : id === 'five' ? [5, 10, 20, 25, 35, 40, 50, 55, 15, 45] : null; }
function optsWords(h, m) {
  var right = words(h, m), o = [right], tries = 0;
  var cands = [words(h % 12 + 1, m), words(h === 1 ? 12 : h - 1, m)];
  if (m > 30) cands.push(words(h, 60 - m)); if (m && m < 30) cands.push(words(h, 60 - m));
  if (m !== 0) { var mh = Math.round(m / 5) || 12, hm = (h % 12) * 5; if (hm !== m) cands.push(words(mh > 12 ? 12 : mh, hm)); }
  shuffle(cands).forEach(function (x) { if (o.length < 3 && o.indexOf(x) < 0) o.push(x); });
  while (o.length < 3 && tries++ < 40) { var x = words(rint(1, 12), m); if (o.indexOf(x) < 0) o.push(x); }
  return shuffle(o);
}
function optsDig(h, m) {
  var o = [dig(h, m)], tries = 0, c = [dig(h % 12 + 1, m), dig(h, (m + 5) % 60), dig(h, (m + 55) % 60), dig(h === 1 ? 12 : h - 1, m)];
  shuffle(c).forEach(function (x) { if (o.length < 3 && o.indexOf(x) < 0) o.push(x); });
  while (o.length < 3 && tries++ < 40) { var x = dig(h, rint(0, 59)); if (o.indexOf(x) < 0) o.push(x); }
  return shuffle(o);
}
var GEN = {
  basic: function (id, i) {
    var h = rint(1, 12), ms = minsFor(id), m = ms ? pick(ms) : rint(1, 59);
    if (id === 'minute' && m % 5 === 0) m = (m + rint(1, 4)) % 60;
    var mode = i % 2 ? 'set' : 'read';
    return { kind: mode, h: h, m: m, text: id === 'minute' ? dig(h, m) : words(h, m), opts: mode === 'read' ? (id === 'minute' ? optsDig(h, m) : optsWords(h, m)) : null, step: id === 'oclock' ? 0 : id === 'minute' ? 1 : id === 'half' ? 30 : id === 'quarter' ? 15 : 5 };
  },
  h24: function (id, i) {
    var H = pick([rint(13, 23), rint(13, 23), rint(1, 11), 0, 12]), m = H === 0 || H === 12 ? 0 : rint(0, 11) * 5, h = h12(H), right = d24(H, m);
    var o = [right], c = [d24((H + 12) % 24, m), d24(h, m), d24((H + 1) % 24, m), d24(H, (m + 30) % 60)];
    shuffle(c).forEach(function (x) { if (o.length < 3 && o.indexOf(x) < 0) o.push(x); });
    var ask = i % 2 ? 'convert' : 'clock';
    return { kind: 'pick', ask: ask, H: H, h: h, m: m, answer: right, opts: shuffle(o), text: dig(h, m) + ' ' + (H === 0 ? 'at midnight' : H === 12 && m === 0 ? 'at noon' : period(H)) };
  },
  elapsed: function (id, i) {
    var sH = rint(7, 16), sm = rint(0, 11) * 5, len = pick([15, 20, 25, 35, 40, 45, 50, 55, 65, 70, 75, 85, 90, 95, 105, 110]), e = sH * 60 + sm + len, eH = Math.floor(e / 60), em = e % 60;
    var thing = pick([['🚌', 'The bus leaves at', 'the trip takes', 'When does it arrive?'], ['⚽', 'The match starts at', 'it lasts', 'When does it end?'], ['🎬', 'The film starts at', 'it is', 'When does it finish?'], ['🍰', 'The cake goes into the oven at', 'it bakes for', 'When is it ready?']]);
    if (i % 2) { var o = [dur(len)], c = [dur(len + 5), dur(len - 5), dur(len + 60), dur(Math.abs(len - 60)), dur(len + 10)]; shuffle(c).forEach(function (x) { if (o.length < 3 && o.indexOf(x) < 0 && x.indexOf('0 minutes') !== 0) o.push(x); });
      return { kind: 'pick', ask: 'howlong', icon: thing[0], start: [sH, sm], end: [eH, em], len: len, answer: dur(len), opts: shuffle(o) }; }
    var right = d24(eH, em), o2 = [right], c2 = [d24(eH, (em + 5) % 60), d24(eH + 1, em), d24(eH - 1 < 0 ? 23 : eH - 1, em), d24(sH + Math.floor(len / 60), (sm + len) % 60)];
    shuffle(c2).forEach(function (x) { if (o2.length < 3 && o2.indexOf(x) < 0) o2.push(x); });
    return { kind: 'pick', ask: 'endtime', icon: thing[0], words: thing, start: [sH, sm], end: [eH, em], len: len, answer: right, opts: shuffle(o2) };
  }
};
function makeTasks(id) { var out = []; for (var i = 0; i < PER; i++) out.push(id === 'h24' ? GEN.h24(id, i) : id === 'elapsed' ? GEN.elapsed(id, i) : GEN.basic(id, i)); return out; }

/* ---------- home ---------- */
VIEWS.home = function () {
  var p = me(), total = 0; STAGES.forEach(function (s) { total += p.st[s.id] || 0; });
  return bar('Clock Cove') + '<div class="hero"><h1>🕰️ Clock Cove</h1><p>Learn to tell the time with Miss Emma.</p><p class="small">⭐ ' + total + ' of ' + STAGES.length * 3 + ' stars</p></div>' + greeting(p) +
    '<div class="menu">' + STAGES.map(function (s, i) { var got = p.st[s.id] || 0; return '<button data-act="stage" data-i="' + i + '"' + (got ? '' : ' class="yel"') + '><span class="ic">' + s.icon + '</span><span style="flex:1">' + (i + 1) + '. ' + s.title + '<small>Ages ' + s.age + '</small></span>' + stars(got) + '</button>'; }).join('') +
    '<button data-go="gate" data-ctx=\'{"to":"grown"}\'><span class="ic">⚙️</span><span>Grown-ups<small>Players, how it works.</small></span></button></div>';
};
function lessonVisual(st, k) {
  var V = { oclock: [[3, 0], [3, 0], [3, 0]], half: [[4, 30], [4, 30]], quarter: [[7, 15], [7, 45], [7, 45]], five: [[3, 20], [3, 20], [3, 40]], minute: [[3, 23], [3, 23], [3, 23]] }[st.id];
  if (V) { var t = V[Math.min(k, V.length - 1)]; return clockSvg(t[0], t[1], 190, words(t[0], t[1])) + legend(); }
  if (st.id === 'h24') return '<div class="row" style="justify-content:center"><span class="dbig">☀️ 3:00 → 15:00</span><span class="dbig">🌙 8:00 → 20:00</span></div>';
  return '<p class="dbig">10:40 → 11:00 → 12:15</p>';
}
ACTS.stage = function (t) { var i = +t.getAttribute('data-i'), p = me(); if (!p.les[STAGES[i].id]) return stageLesson(i); go('intro', { si: i }); };
function stageLesson(i) {
  var st = STAGES[i];
  startLesson({ title: st.icon + ' ' + st.title, steps: st.lesson.map(function (l, k) { return [l, lessonVisual(st, k)]; }), doneLabel: "▶️ Let's start", onDone: function () { var p = me(); p.les[st.id] = today(); save(); startStage(i); } });
}
VIEWS.intro = function (c) {
  var st = STAGES[c.si];
  return bar(st.icon + ' ' + st.title, 'home') + teacher('<p>' + esc(named(talk('start'), me())) + '</p><p class="small">' + esc(st.lesson[1]) + '</p>', 'hello') + '<div class="center">' + lessonVisual(st, 1) + '</div>' +
    '<div class="grid2" style="margin-top:12px"><button data-act="relesson">💡 Show me again</button><button class="prim" data-act="begin">▶️ Start</button></div>';
};
AFTER.intro = function () { say(talk('start')); };
ACTS.relesson = function () { stageLesson(ctx.si); };
ACTS.begin = function () { startStage(ctx.si); };
function startStage(i) { go('task', { si: i, tasks: makeTasks(STAGES[i].id), i: 0, miss: 0, tries: 0, streak: 0, first: true }); }

/* ---------- one question ---------- */
VIEWS.task = function (c) {
  var st = STAGES[c.si], T = c.tasks[c.i], h = '<div class="row" style="margin:4px 0 8px"><div class="prog" style="flex:5"><i style="width:' + Math.round(100 * c.i / PER) + '%"></i></div><div style="flex:0 0 auto">' + (c.i + 1) + '/' + PER + '</div></div>', locked = c.show || c.okNow;
  if (T.kind === 'read') {
    h += '<div class="card center"><p class="q">What time does this clock show?</p>' + clockSvg(T.h, T.m, 230, 'A clock') + (c.si <= 1 ? legend() : '') + '</div><div class="opts">' +
      T.opts.map(function (o) { return '<button class="opt' + (c.show && o === T.text ? ' right' : '') + (c.picked === o && o !== T.text ? ' wrong' : '') + '" data-act="opt" data-v="' + esc(o) + '"' + (locked ? ' disabled' : '') + '>' + esc(o) + '</button>'; }).join('') + '</div>';
  } else if (T.kind === 'set') {
    if (c.sh == null) { c.sh = T.h === 12 && T.m === 0 ? 6 : 12; c.sm = 0; }
    h += '<div class="card center"><p class="q">Set the clock to <b class="target">' + esc(T.text) + '</b></p>' + clockSvg(c.sh, c.sm, 220, 'Your clock') + (c.si <= 1 ? legend() : '') + (c.show ? '<p class="small">You set ' + esc(words(c.sh, c.sm)) + '.</p>' : '') + '</div>' +
      (locked ? '' : '<div class="setrow"><span class="hh">Hour</span><button data-act="adj" data-h="-1">◀</button><button data-act="adj" data-h="1">▶</button></div>' +
        (T.step ? '<div class="setrow"><span class="mh">Minutes</span>' + (T.step === 1 ? '<button data-act="adj" data-m="-5">−5</button><button data-act="adj" data-m="-1">−1</button><button data-act="adj" data-m="1">+1</button><button data-act="adj" data-m="5">+5</button>' : '<button data-act="adj" data-m="' + (-T.step) + '">◀</button><button data-act="adj" data-m="' + T.step + '">▶</button>') + '</div>' : '') +
        '<p><button class="prim wide" data-act="checkSet">✓ Check my clock</button></p>');
  } else {
    var q = T.ask === 'clock' ? '<p class="q">' + dayIcon(T.H) + ' It is ' + esc(T.H === 0 ? 'midnight' : T.H === 12 && T.m === 0 ? 'noon' : period(T.H).replace('in the ', '')) + '. What is this in 24-hour time?</p>' + clockSvg(T.h, T.m, 200, 'A clock')
      : T.ask === 'convert' ? '<p class="q">Write <b class="target">' + esc(T.text) + '</b> in 24-hour time.</p><p class="dbig">' + dayIcon(T.H) + '</p>'
      : T.ask === 'endtime' ? '<p class="dbig">' + T.icon + '</p><p class="q">' + esc(T.words[1]) + ' <b>' + d24(T.start[0], T.start[1]) + '</b> and ' + esc(T.words[2]) + ' <b>' + esc(dur(T.len)) + '</b>. ' + esc(T.words[3]) + '</p>'
      : '<p class="dbig">' + T.icon + '</p><p class="q">It starts at <b>' + d24(T.start[0], T.start[1]) + '</b> and ends at <b>' + d24(T.end[0], T.end[1]) + '</b>. How long does it take?</p>';
    h += '<div class="card center">' + q + '</div><div class="opts">' + T.opts.map(function (o) { return '<button class="opt' + (c.show && o === T.answer ? ' right' : '') + (c.picked === o && o !== T.answer ? ' wrong' : '') + '" data-act="opt" data-v="' + esc(o) + '"' + (locked ? ' disabled' : '') + '>' + esc(o) + '</button>'; }).join('') + '</div>';
  }
  if (c.msg) h += teacher('<p>' + c.msg + '</p>', (c.okNow ? 'cheer' : 'coach') + ' pop');
  if (c.show) h += '<button class="prim wide" data-act="nextTask">Next ▶</button>';
  return bar(st.icon + ' ' + st.title, 'home') + h;
};
AFTER.task = function (c) { if (c.first) { c.first = false; var T = c.tasks[0]; say(T.kind === 'set' ? 'Set the clock to the time shown.' : 'What time does this clock show?'); } };
ACTS.adj = function (t) {
  var c = ctx, dh = +(t.getAttribute('data-h') || 0), dm = +(t.getAttribute('data-m') || 0); if (c.show || c.okNow) return;
  var tot = ((c.sh % 12) * 60 + c.sm + dh * 60 + dm + 720) % 720; c.sh = Math.floor(tot / 60) || 12; c.sm = tot % 60; c.msg = ''; pop(); render();
};
ACTS.opt = function (t) { var c = ctx, T = c.tasks[c.i], v = t.getAttribute('data-v'); if (c.show || c.okNow) return; c.picked = v; check(c, v === (T.kind === 'read' ? T.text : T.answer), true); };
ACTS.checkSet = function () { var c = ctx, T = c.tasks[c.i]; if (c.show || c.okNow) return; check(c, c.sh % 12 === T.h % 12 && c.sm === T.m, false); };
function explainTask(T, c) {
  if (T.kind === 'read' || T.kind === 'set') {
    var m = T.m, h = T.h, k = m / 5;
    var hour = m === 0 ? 'The long hand points to 12, so it is o\'clock, and the short hand points to ' + h + '.' : m <= 30 ? 'The short hand has just gone past ' + h + ', so the hour is ' + h + '.' : 'The short hand is nearly at ' + nextH(h) + ', so we count to ' + nextH(h) + '.';
    var mins = m === 0 ? '' : m % 5 === 0 ? ' The long hand points to ' + (k === 0 ? 12 : k) + ', which is ' + (m <= 30 ? m + ' minutes past.' : (60 - m) + ' minutes to.') : ' The long hand is ' + m + ' small marks round from 12: ' + m + ' minutes.';
    return (T.kind === 'set' && c ? 'You set ' + esc(words(c.sh, c.sm)) + '. ' : '') + hour + mins + ' So it is <b>' + esc(T.kind === 'read' && T.text.indexOf(':') > 0 ? T.text : words(h, m)) + '</b>.';
  }
  if (T.ask === 'clock' || T.ask === 'convert') return T.H >= 13 ? T.h + ' ' + esc(period(T.H)) + ' is after 12 noon, so add 12: ' + T.h + ' + 12 = ' + T.H + '. That is <b>' + T.answer + '</b>.' : T.H === 0 ? 'Midnight starts a new day, so it is <b>' + T.answer + '</b>.' : T.H === 12 ? '12 noon stays 12: <b>' + T.answer + '</b>.' : 'In the morning the hour stays the same, with a zero in front: <b>' + T.answer + '</b>.';
  var s = T.start[0] * 60 + T.start[1], toHour = (60 - T.start[1]) % 60, rest = T.len - toHour;
  var steps = toHour && rest > 0 ? 'From ' + d24(T.start[0], T.start[1]) + ' to ' + d24(T.start[0] + 1, 0) + ' is ' + toHour + ' minutes, then ' + esc(dur(rest)) + ' more' : 'Count on ' + esc(dur(T.len));
  return steps + (T.ask === 'endtime' ? ' takes us to <b>' + T.answer + '</b>.' : ': altogether <b>' + esc(T.answer) + '</b>.');
}
function check(c, ok, oneTry) {
  var T = c.tasks[c.i], st = STAGES[c.si];
  if (ok) {
    if (c.tries === 0) c.streak++; else c.streak = 0;
    var pr = praise(c, c.tries > 0, null); c.okNow = true; c.msg = esc(pr.text); ding(); say(pr.line); render();
    setTimeout(function () { if (screen === 'task' && ctx === c) nextTask(c); }, 1400); return;
  }
  c.tries++; if (c.tries === 1) c.miss++; c.streak = 0; oops();
  var ek = T.kind === 'read' ? 'read' : T.kind === 'set' ? 'set' : (T.ask === 'clock' || T.ask === 'convert') ? 'd24' : 'elapsed';
  if (oneTry || c.tries >= 2) { var wl = talk('wrong'); c.show = true; c.msg = esc(named(wl, me())) + '</p><p>' + explainTask(T, c); say([wl, DATA.explain[ek]]); render(); return; }
  var hl = talk('hint'); c.msg = esc(hl) + '</p><p>' + (T.kind === 'set' ? 'Your clock says ' + esc(words(c.sh, c.sm)) + '. Check the ' + (c.sm !== T.m ? '<span class="mh">long hand</span> first.' : '<span class="hh">short hand</span>.') : ''); say(hl); render();
  var el = $('.clock'); if (el) el.classList.add('shake');
}
ACTS.nextTask = function () { nextTask(ctx); };
function nextTask(c) { c.i++; c.tries = 0; c.msg = ''; c.show = false; c.okNow = false; c.picked = null; c.sh = null; if (c.i >= PER) return finishStage(c); render(); }
function finishStage(c) {
  var p = me(), st = STAGES[c.si], s = c.miss <= 1 ? 3 : c.miss <= 3 ? 2 : 1;
  if (s > (p.st[st.id] || 0)) p.st[st.id] = s; p.done++;
  setMemo(p, 'Last time we worked on ' + st.memo + (c.miss >= 3 ? ', and some clocks were tricky.' : ', and you did really well.'), c.miss >= 3); save();
  var rk = reflectKind((PER - c.miss) / PER);
  go('stageDone', { si: c.si, stars: s, miss: c.miss, rk: rk }); say(['Stage complete!', talk(rk)]);
  if (s === 3) { fanfare(); confetti(24, ['🕰️', '⭐', '✨', '🎉']); } else ding();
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
  return '<div class="card"><h3>How it works</h3><p class="small">Seven stages, from o\'clock to 24-hour time and working out how long things take. Each stage starts with a short lesson from Miss Emma. Questions switch between reading a clock and setting the hands with the buttons. A wrong answer gets a hint and a second try where possible, then Miss Emma explains it step by step. Times are written the South African way: 15:00 for 3 in the afternoon.</p></div>';
}
if (TEST) window.__g = { ctx: function () { return ctx; }, DB: DB, GEN: GEN, words: words, makeTasks: makeTasks };
render();
