// node chkmp.js FILE… : checks MPG pages (four different options, no pipe in the text, bold and italics in pairs, example complete)
const fs = require('fs'); let bad = 0, n = 0, les = 0;
for (const file of process.argv.slice(2)) {
  const s = fs.readFileSync(file, 'utf8'), names = [...new Set(s.match(/\b[a-zA-Z_]\w*\b/g))].filter(x => /^(il|ec|mx|svg|uk|ax|cx|ml|gv|ey|bv|my|et|[f-t][a-z])[A-Z]\w*$/.test(x) && !new RegExp('const ' + x + ' =').test(s) && !['jyPic'].includes(x));
  const chk = [];
  new Function('IC', 'LM_NO', 'LM_YES', 'MPG', 'jyPic', ...names, s)({}, { add() {} }, { add() {} }, (id, p, q) => chk.push([id, p, q]), () => {}, ...names.map(() => () => ''));
  for (const [id, ps, pi] of chk) { les++; if (!pi || pi.length !== ps.length) { bad++; console.log('PICS', id); }
    for (const [h, t, c, ex] of ps) { n++; const o = (c || '').split('|'); const b = m => { bad++; console.log(m, id, h); };
      if (o.length !== 4 || new Set(o).size !== 4) b('OPTIONS ' + o.length); if (/\|/.test(t)) b('PIPE'); if (/<[a-z]/i.test(t)) b('TAG'); if ((t.match(/\*\*/g) || []).length % 2) b('BOLD'); if ((t.replace(/\*\*/g, '').match(/\*/g) || []).length % 2) b('ITALIC');
      if (!ex || !Array.isArray(ex[1]) || !ex[2]) b('EXAMPLE'); if (t.length < 700 || t.length > 1350) console.log('length', t.length, id, h); if (/\d,\d{3}\b(?!\s*(kg|m|km|t|s)\b)/.test(t)) console.log('comma number?', id, t.match(/.{8}\d,\d{3}.{6}/)[0]); } } }
console.log(les, 'lessons', n, 'pages, bad', bad);
