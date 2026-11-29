/* ---------- Spelling Splash ---------- */
var SETS = DATA.sets, STG = DATA.stages, WORD = {};
SETS.forEach(function (s, si) { s.words.forEach(function (w) { WORD[w[0]] = { si: si, w: w }; }); });
var PRAISE = ['Brilliant spelling!', 'Well done!', 'Great job!', 'Super!'];
function newPlayer() { return { sets: {}, tank: [], miss: {}, spelt: 0 }; }
function setStars(n, of) { var r = n / of; return r >= 0.9 ? 3 : r >= 0.7 ? 2 : 1; }

/* ---------- home ---------- */
VIEWS.home = function () {
  var p = me(), tricky = Object.keys(p.miss).length;
  return bar('Spelling Splash') +
    '<div class="hero"><h1>🔤 Spelling Splash</h1><p>Hi ' + esc(p.name) + '! Listen to a word, then build it.</p><div class="tank">' + (p.tank.length ? p.tank.join(' ') : '<span class="small" style="letter-spacing:0">Finish a set to add a sea creature to your tank.</span>') + '</div></div>' +
    '<div class="menu">' + (tricky ? '<button class="yel" data-act="trickySet"><span class="ic">🎯</span><span>My tricky words (' + tricky + ')<small>Words you are still learning.</small></span></button>' : '') +
    STG.map(function (st, gi) {
      return '<h3 class="stg">' + st[1] + ' ' + st[0] + ' <span class="small mut">ages ' + st[2] + '</span></h3>' + SETS.map(function (s, si) {
        if (s.stage !== gi) return ''; var got = p.sets[s.id] || 0;
        return '<button data-act="openSet" data-i="' + si + '"><span class="ic">' + s.icon + '</span><span style="flex:1">' + esc(s.title) + '<small>' + s.words.slice(0, 3).map(function (w) { return w[0]; }).join(', ') + ' …</small></span>' + stars(got) + '</button>';
      }).join('');
    }).join('') +
    '<button data-go="gate" data-ctx=\'{"to":"grown"}\'><span class="ic">⚙️</span><span>Grown-ups<small>Players, voice, how it works.</small></span></button></div>';
};
ACTS.openSet = function (t) { go('intro', { si: +t.getAttribute('data-i') }); };
VIEWS.intro = function (c) {
  var s = SETS[c.si];
  return bar(s.icon + ' ' + esc(s.title), 'home') + '<div class="card pop"><h2>' + s.icon + ' ' + esc(s.title) + '</h2><div class="tip">' + esc(s.intro) + ' <button class="ghost" data-act="sayIntro" aria-label="Read aloud">🔊</button></div>' +
    '<div class="row" style="justify-content:center">' + s.words.slice(0, 3).map(function (w) { return '<span class="chip big" style="font-size:24px">' + w[1] + ' <span>' + hlWord(w[0], s, w[3]) + '</span></span>'; }).join('') + '</div></div>' +
    '<button class="prim wide" data-act="startSet">▶️ Spell ' + s.words.length + ' words</button>';
};
AFTER.intro = function (c) { say(SETS[c.si].intro); };
ACTS.sayIntro = function () { say(SETS[ctx.si].intro); };
ACTS.startSet = function () { var s = SETS[ctx.si]; begin(ctx.si, shuffle(s.words).map(function (w) { return { si: ctx.si, w: w }; })); };
ACTS.trickySet = function () {
  var p = me(), ws = Object.keys(p.miss).filter(function (w) { return WORD[w]; }).sort(function (a, b) { return p.miss[b] - p.miss[a]; }).slice(0, 10);
  if (!ws.length) return; begin(-1, shuffle(ws).map(function (w) { return WORD[w]; }));
};
function begin(si, list) { go('spell', { si: si, list: list, n: list.length, i: 0, first: 0, sayNow: true }); }

/* ---------- spelling one word ---------- */
function tilesFor(word, decoys) {
  var low = word.toLowerCase(), pairs = { b: 'd', d: 'b', m: 'n', n: 'm', c: 'k', k: 'c', p: 'b', f: 'v', v: 'f', s: 'z', g: 'j', i: 'e', e: 'i', a: 'u', u: 'a', o: 'u', w: 'v', t: 'd' };
  var conf = []; low.split('').forEach(function (ch) { var x = pairs[ch]; if (x && low.indexOf(x) < 0 && conf.indexOf(x) < 0) conf.push(x); });
  var pool = 'abcdefghijklmnoprstuwy'.split('').filter(function (ch) { return low.indexOf(ch) < 0; });
  var extra = shuffle(conf).concat(shuffle(pool)).filter(function (x, i, a) { return a.indexOf(x) === i; }).slice(0, decoys);
  return shuffle(word.split('').concat(extra)).map(function (ch, i) { return { ch: ch, id: i, used: false }; });
}
function hlWord(w, s, extra) {
  var marks = [], i, j; for (i = 0; i < w.length; i++) marks.push(false);
  if (s.id === 'magic') { marks[w.length - 1] = true; marks[w.length - 3] = true; }
  else if (extra && extra.indexOf('-') < 0) { var k = w.indexOf(extra); if (k >= 0) for (j = 0; j < extra.length; j++) marks[k + j] = true; }
  else if (s.hl) { var re = new RegExp(s.hl, 'g'), m; while ((m = re.exec(w))) { for (j = 0; j < m[0].length; j++) marks[m.index + j] = true; if (!m[0].length) re.lastIndex++; } }
  return w.split('').map(function (ch, n) { return marks[n] ? '<span class="hl">' + esc(ch) + '</span>' : esc(ch); }).join('');
}
function blanked(sentence, word) { var k = sentence.toLowerCase().indexOf(word.toLowerCase()); return k < 0 ? sentence : esc(sentence.slice(0, k)) + '<span class="blank">' + word.replace(/./g, '_') + '</span>' + esc(sentence.slice(k + word.length)); }
function setupWord(c) {
  var e = c.list[c.i], s = SETS[e.si], w = e.w[0];
  c.word = w; c.tiles = tilesFor(w, s.decoys); c.slots = w.split('').map(function () { return null; }); c.locked = w.split('').map(function () { return false; }); c.tries = 0; c.phase = 'spell'; c.marks = null;
}
VIEWS.spell = function (c) {
  if (!c.word) setupWord(c);
  var e = c.list[c.i], s = SETS[e.si], w = e.w, title = c.si >= 0 ? s.icon + ' ' + esc(s.title) : '🎯 Tricky words';
  var h = '<div class="row" style="margin:4px 0 8px"><div class="prog" style="flex:5"><i style="width:' + Math.round(100 * Math.min(c.i, c.n) / c.n) + '%"></i></div><div style="flex:0 0 auto">' + Math.min(c.i + 1, c.n) + '/' + c.n + (c.i >= c.n ? ' +' : '') + '</div></div>';
  h += '<div class="card center wordcard"><div class="pic">' + w[1] + '</div><p class="sent">' + (c.phase === 'show' || c.phase === 'ok' ? esc(w[2]) : blanked(w[2], w[0])) + '</p><div class="row" style="justify-content:center"><button class="sky" data-act="hear">🔊 Hear it</button></div></div>';
  if (c.phase === 'show') {
    h += '<div class="card center pop"><p class="small mut">Look carefully:</p><div class="answer">' + hlWord(w[0], s, w[3]) + '</div>' + (w[3] && w[3].indexOf('-') >= 0 ? '<p class="big" style="font-size:26px;color:var(--soft)">' + esc(w[3].split('-').join(' · ')) + '</p>' : '') +
      '<p class="small">' + (s.id === 'silent' ? 'The coloured letter is silent, but we still write it.' : s.id === 'magic' ? 'The silent e makes the vowel say its name.' : s.hl ? 'Look at the coloured letters: they make one sound together.' : 'Say the letters out loud as you look.') + '</p><p class="small mut">We\'ll try this word again at the end.</p></div>' +
      '<button class="prim wide" data-act="nextWord">Got it ▶</button>';
  } else {
    h += '<div class="slots' + (c.word.length > 7 ? ' long' : '') + '" id="slots">' + c.slots.map(function (tid, i) {
      var ch = tid === null ? '' : c.tiles[tid].ch, cls = 'slot' + (c.locked[i] ? ' good' : '') + (c.marks && c.marks[i] === 0 ? ' bad' : '') + (c.phase === 'ok' ? ' good' : '');
      return '<button class="' + cls + '" data-act="slot" data-i="' + i + '" aria-label="Letter ' + (i + 1) + '">' + esc(ch) + '</button>';
    }).join('') + '</div>';
    if (c.phase === 'ok') h += '<div class="center big ok pop">' + c.okMsg + '</div>';
    else {
      h += '<div class="tiles">' + c.tiles.map(function (t) { return '<button class="tile' + (t.used ? ' used' : '') + '" data-act="tile" data-id="' + t.id + '"' + (t.used ? ' disabled' : '') + '>' + esc(t.ch) + '</button>'; }).join('') + '</div>' +
        '<div class="grid2" style="margin-top:12px"><button data-act="back1">⌫ Undo</button><button class="prim" data-act="checkWord"' + (c.slots.indexOf(null) >= 0 ? ' disabled' : '') + '>✓ Check</button></div>';
      if (c.tries === 1) h += '<div class="tip small">Nearly! The green letters are right. Fill in the rest.</div>';
    }
  }
  return bar(title, 'home') + h;
};
AFTER.spell = function (c) { if (c.sayNow) { c.sayNow = false; hearWord(c); } };
function hearWord(c) { var w = c.list[c.i].w; say([w[0], w[2], w[0]]); }
ACTS.hear = function () { hearWord(ctx); };
ACTS.tile = function (t) {
  var c = ctx; if (c.phase !== 'spell') return; var tile = c.tiles[+t.getAttribute('data-id')], k = -1;
  for (var i = 0; i < c.slots.length; i++) if (c.slots[i] === null && !c.locked[i]) { k = i; break; }
  if (k < 0 || tile.used) return; tile.used = true; c.slots[k] = tile.id; c.marks = null; pop(); render();
};
ACTS.slot = function (t) { var c = ctx; if (c.phase !== 'spell') return; var i = +t.getAttribute('data-i'); if (c.locked[i] || c.slots[i] === null) return; c.tiles[c.slots[i]].used = false; c.slots[i] = null; pop(); render(); };
ACTS.back1 = function () { var c = ctx; if (c.phase !== 'spell') return; for (var i = c.slots.length - 1; i >= 0; i--) if (c.slots[i] !== null && !c.locked[i]) { c.tiles[c.slots[i]].used = false; c.slots[i] = null; break; } pop(); render(); };
function onKey(e) {
  var c = ctx;
  if (screen === 'spell' && c.phase === 'spell') {
    if (e.key === 'Backspace') { e.preventDefault(); ACTS.back1(); return; }
    if (e.key === 'Enter') { if (c.slots.indexOf(null) < 0) ACTS.checkWord(); return; }
    if (e.key.length === 1) { var t = c.tiles.filter(function (x) { return !x.used && x.ch === e.key; })[0] || c.tiles.filter(function (x) { return !x.used && x.ch.toLowerCase() === e.key.toLowerCase(); })[0]; if (t) ACTS.tile({ getAttribute: function () { return String(t.id); } }); }
  } else if (screen === 'spell' && c.phase === 'show' && e.key === 'Enter') ACTS.nextWord();
  else if (screen === 'gate') { if (/^[0-9]$/.test(e.key)) PADS.gate(e.key); else if (e.key === 'Backspace') PADS.gate('⌫'); else if (e.key === 'Enter') PADS.gate('✓'); }
}
ACTS.checkWord = function () {
  var c = ctx, p = me(); if (c.phase !== 'spell' || c.slots.indexOf(null) >= 0) return;
  var typed = c.slots.map(function (tid) { return c.tiles[tid].ch; }).join(''), w = c.word, e = c.list[c.i];
  if (typed === w) {
    var firstTry = c.tries === 0;
    if (firstTry && c.i < c.n) c.first++;
    if (firstTry) { if (p.miss[w]) { p.miss[w]--; if (p.miss[w] <= 0) delete p.miss[w]; } } else p.miss[w] = (p.miss[w] || 0) + 1;
    p.spelt++; save();
    c.phase = 'ok'; c.okMsg = '✓ ' + (firstTry ? pick(PRAISE) : 'Well done!'); render(); ding(); splash(); say(c.okMsg.slice(2));
    setTimeout(function () { if (screen === 'spell' && ctx === c) ACTS.nextWord(); }, 1500); return;
  }
  c.tries++; oops();
  var sl = $('#slots'); if (sl) sl.classList.add('shake');
  if (c.tries === 1) {
    c.marks = [];
    for (var i = 0; i < w.length; i++) { var ok = c.tiles[c.slots[i]].ch === w[i]; c.marks.push(ok ? 1 : 0); if (ok) c.locked[i] = true; }
    setTimeout(function () { if (screen !== 'spell' || ctx !== c) return; for (var j = 0; j < w.length; j++) if (!c.locked[j] && c.slots[j] !== null) { c.tiles[c.slots[j]].used = false; c.slots[j] = null; } c.marks = null; render(); }, 900);
    render(); say('Nearly! The green letters are right. Try again.'); return;
  }
  p.miss[w] = (p.miss[w] || 0) + 1; save();
  if (!e.again) c.list.push({ si: e.si, w: e.w, again: true });
  c.phase = 'show'; render(); say(["Let's look at this word together.", w]);
};
ACTS.nextWord = function () {
  var c = ctx; if (screen !== 'spell') return;
  c.i++; c.word = null;
  if (c.i >= c.list.length) return finishSet(c);
  c.sayNow = true; render();
};
function finishSet(c) {
  var p = me(), st = setStars(c.first, c.n), s = c.si >= 0 ? SETS[c.si] : null, newFish = null;
  if (s) { if (st > (p.sets[s.id] || 0)) p.sets[s.id] = st; if (p.tank.indexOf(s.creature) < 0) { p.tank.push(s.creature); newFish = s.creature; } }
  save(); go('setDone', { si: c.si, stars: st, first: c.first, n: c.n, fish: newFish });
  say('Set complete!'); if (st === 3 || newFish) { fanfare(); confetti(24, ['🫧', '🐠', '⭐', '💧', '✨']); } else ding();
}
VIEWS.setDone = function (c) {
  var s = c.si >= 0 ? SETS[c.si] : null, nx = s ? SETS[c.si + 1] : null;
  return bar('Set complete', 'home') + '<div class="card center pop"><div style="font-size:44px">' + stars(c.stars) + '</div><h2 style="margin-top:6px">' + (s ? s.icon + ' ' + esc(s.title) : '🎯 Tricky words') + '</h2>' +
    '<p>' + c.first + ' of ' + c.n + ' words right first time.</p>' + (c.fish ? '<p class="big" style="font-size:48px">' + c.fish + '</p><p><b>A new friend joins your tank!</b></p>' : '') + '</div>' +
    '<div class="grid2">' + (s ? '<button class="yel" data-act="openSet" data-i="' + c.si + '">🔁 Again</button>' : '<button class="yel" data-act="trickySet">🔁 Again</button>') +
    (nx ? '<button class="prim" data-act="openSet" data-i="' + (c.si + 1) + '">Next: ' + nx.icon + ' ' + esc(nx.title) + '</button>' : (Object.keys(me().miss).length && s ? '<button class="prim" data-act="trickySet">🎯 Tricky words</button>' : '')) + '</div><p><button class="wide" data-go="home">🏠 Menu</button></p>';
};

/* ---------- grown-ups ---------- */
function grownExtra() {
  return '<div class="card"><h3>How it works</h3><p class="small">Each set teaches one spelling pattern (from short vowel sounds in Starter up to silent letters and tricky spellings in Champion), with a short explanation before the first word. A word is read on its own, in a sentence, then on its own again. Letters in the right place turn green after a first try; after a second try the game shows the word with its pattern coloured and asks it again at the end of the set. Words that needed help go into "My tricky words" until your child spells them right first time.</p>' +
    '<p class="small mut">Spelling is British and South African English (colour, practise). The words are common words for ages 5 to 10.</p></div>';
}

if (TEST) window.__g = { ctx: function () { return ctx; }, DB: DB, SETS: SETS };
render();
