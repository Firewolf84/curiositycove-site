/* ---------- Rainbow Shapes (ages 3 to 5) ---------- */
var GAME_EMOJI = '🌈', GAME_SUB = 'Colours and shapes with Miss Emma', GAME_HOW = 'Eight games: find the colour, find the shape, big and small, colour buckets, more colours and shapes, and finding a colour and shape together (the blue triangle). Colours and shapes are drawn in the game, so they look the same on every screen.';
var COLS = DATA.colours, SHAPES = DATA.shapes, INK2 = '#3A2942';
function hexOf(name) { for (var i = 0; i < COLS.length; i++) if (COLS[i][0] === name) return COLS[i][1]; return '#ccc'; }
function star(cx, cy, r1, r2) { var p = []; for (var i = 0; i < 10; i++) { var a = Math.PI / 5 * i - Math.PI / 2, r = i % 2 ? r2 : r1; p.push((cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1)); } return p.join(' '); }
function shapeSvg(sh, fill, size) {
  var s = size || 90, st = ' fill="' + fill + '" stroke="' + INK2 + '" stroke-width="5" stroke-linejoin="round"', b;
  if (sh === 'circle') b = '<circle cx="50" cy="50" r="40"' + st + '/>';
  else if (sh === 'square') b = '<rect x="12" y="12" width="76" height="76" rx="4"' + st + '/>';
  else if (sh === 'triangle') b = '<polygon points="50,9 92,88 8,88"' + st + '/>';
  else if (sh === 'star') b = '<polygon points="' + star(50, 54, 44, 19) + '"' + st + '/>';
  else if (sh === 'heart') b = '<path d="M50 88 C 18 66 6 48 10 32 C 14 14 38 10 50 28 C 62 10 86 14 90 32 C 94 48 82 66 50 88 Z"' + st + '/>';
  else if (sh === 'rectangle') b = '<rect x="6" y="28" width="88" height="46" rx="4"' + st + '/>';
  else if (sh === 'oval') b = '<ellipse cx="50" cy="50" rx="44" ry="28"' + st + '/>';
  else if (sh === 'diamond') b = '<polygon points="50,6 86,50 50,94 14,50"' + st + '/>';
  else if (sh === 'balloon') b = '<path d="M50 74 q -4 12 4 22" fill="none" stroke="' + INK2 + '" stroke-width="3"/><ellipse cx="50" cy="40" rx="30" ry="36"' + st + '/><polygon points="45,76 55,76 50,70"' + st + '/><ellipse cx="40" cy="26" rx="6" ry="10" fill="#fff" opacity=".45"/>';
  else if (sh === 'bucket') b = '<path d="M22 30 Q50 2 78 30" fill="none" stroke="' + INK2 + '" stroke-width="5"/><path d="M14 34 H86 L76 92 H24 Z"' + st + '/><ellipse cx="50" cy="34" rx="36" ry="8" fill="#fff" opacity=".5" stroke="' + INK2 + '" stroke-width="4"/>';
  return '<svg class="shp" width="' + s + '" height="' + s + '" viewBox="0 0 100 100" aria-hidden="true">' + b + '</svg>';
}
function colourNames(n) { return COLS.slice(0, n).map(function (x) { return x[0]; }); }
function makeQ(l, c) {
  if (l.kind === 'colour') {
    var col = fresh(c, colourNames(l.n)), opts = choices(col, colourNames(l.n), l.n > 4 ? 4 : 3);
    return { say: [DATA.tapColour[col]], opts: opts.map(function (x) { return { html: shapeSvg('balloon', hexOf(x), 100), ok: x === col, label: x + ' balloon' }; }), after: DATA.name[col], hint: DATA.tapColour[col] };
  }
  if (l.kind === 'shape') {
    var pool = SHAPES.slice(0, l.n), sh = fresh(c, pool), o2 = choices(sh, pool, l.n > 4 ? 4 : 3), cs = shuffle(colourNames(8));
    return { say: [DATA.tapShape[sh]], opts: o2.map(function (x, i) { return { html: shapeSvg(x, hexOf(cs[i]), 96), ok: x === sh, label: x }; }), after: DATA.name[sh], hint: DATA.tapShape[sh] };
  }
  if (l.kind === 'size') {
    var big = Math.random() < 0.5, e = fresh(c, ['🐘', '🐻', '🍎', '🚗', '🐶', '🌻', '🦒', '🐟', '🎈', '🐸']), bigFirst = Math.random() < 0.5;
    var o = [{ html: '<span style="font-size:96px">' + e + '</span>', ok: big, label: 'big' }, { html: '<span style="font-size:38px">' + e + '</span>', ok: !big, label: 'small' }];
    return { say: [big ? DATA.big : DATA.small], cols: 2, opts: bigFirst ? o : [o[1], o[0]] };
  }
  if (l.kind === 'sort') {
    var names = colourNames(l.n), cc = fresh(c, names), shp = pick(SHAPES.slice(0, 6)), bk = l.n > 4 ? choices(cc, names, 4) : shuffle(names);
    return { say: [DATA.sort], show: shapeSvg(shp, hexOf(cc), 110), cols: bk.length > 4 ? 3 : 2, opts: bk.map(function (x) { return { html: shapeSvg('bucket', hexOf(x), 92), ok: x === cc, label: x + ' bucket' }; }), after: DATA.name[cc] };
  }
  /* both: the blue triangle, among things that share its colour or its shape */
  var cn = colourNames(4), sp = SHAPES.slice(0, 6), key, tc, ts;
  do { tc = pick(cn); ts = pick(sp); key = tc + ' ' + ts; } while (c.prev.indexOf(key) >= 0); c.prev.push(key); if (c.prev.length > 3) c.prev.shift();
  var list = [[tc, ts], [tc, pick(sp.filter(function (x) { return x !== ts; }))], [pick(cn.filter(function (x) { return x !== tc; })), ts]], tries = 0;
  while (list.length < 4 && tries++ < 50) { var d = [pick(cn), pick(sp)]; if (!list.some(function (x) { return x[0] === d[0] && x[1] === d[1]; })) list.push(d); }
  return { say: [DATA.tapBoth[key]], cols: 2, opts: shuffle(list).map(function (x) { return { html: shapeSvg(x[1], hexOf(x[0]), 96), ok: x[0] === tc && x[1] === ts, label: x[0] + ' ' + x[1] }; }), hint: DATA.tapBoth[key] };
}
if (TEST) window.__g = { ctx: function () { return ctx; }, DB: DB };
totsStart();
