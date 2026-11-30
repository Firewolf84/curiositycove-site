/* Curiosity Cove: show Fluent Emoji (Microsoft, MIT) instead of each device's own emoji, so pictures look the same on
   iPads, Android, Windows and Chromebooks. Text emoji in the page become <img class="fe">; an emoji that is the whole
   content of an SVG <text> becomes an SVG <image>. Anything without a Fluent file (or that fails to load) stays as text.
   Usage: ccFluent(baseUrl, rootElement) once; it watches the root for changes. */
function ccFluent(base, root) {
  var NAMES = null, RE = /(?:\p{Regional_Indicator}{2}|[#*0-9]️?⃣|\p{Extended_Pictographic}(?:️|\p{Emoji_Modifier})?(?:‍\p{Extended_Pictographic}(?:️|\p{Emoji_Modifier})?)*)/gu;
  var SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, INPUT: 1, OPTION: 1, SELECT: 1, TITLE: 1, CODE: 1 };
  function file(s) {
    var k = [], i, c; for (i = 0; i < s.length; i++) { c = s.codePointAt(i); if (c > 0xffff) i++; k.push(c.toString(16).padStart(4, '0')); }
    var full = k.join('-'), nf = k.filter(function (x) { return x !== 'fe0f'; }).join('-');
    return NAMES[full] ? full : NAMES[nf] ? nf : NAMES[nf + '-fe0f'] ? nf + '-fe0f' : null;
  }
  function fallback(img) { img.onerror = null; var t = document.createTextNode(img.alt); if (img.parentNode) img.parentNode.replaceChild(t, img); }
  function doText(node) {
    var t = node.nodeValue; RE.lastIndex = 0; if (!RE.test(t)) return;
    var frag = document.createDocumentFragment(), last = 0, m, any = false; RE.lastIndex = 0;
    while ((m = RE.exec(t))) {
      var f = file(m[0]); if (!f) continue;
      if (m.index > last) frag.appendChild(document.createTextNode(t.slice(last, m.index)));
      var img = document.createElement('img'); img.className = 'fe'; img.alt = m[0]; img.draggable = false; img.setAttribute('aria-label', m[0]);
      img.onerror = function () { fallback(this); }; img.src = base + f + '.svg'; frag.appendChild(img); last = m.index + m[0].length; any = true;
    }
    if (!any) return; if (last < t.length) frag.appendChild(document.createTextNode(t.slice(last)));
    node.parentNode.replaceChild(frag, node);
  }
  function doSvgText(el) {
    var s = (el.textContent || '').trim(); if (!s || el.children.length) return; RE.lastIndex = 0; var m = RE.exec(s); if (!m || m[0] !== s) return;
    var f = file(s); if (!f) return;
    var cs = window.getComputedStyle(el), fs = parseFloat(el.getAttribute('font-size')) || parseFloat(cs.fontSize) || 16;
    var x = parseFloat(el.getAttribute('x')) || 0, y = parseFloat(el.getAttribute('y')) || 0, an = el.getAttribute('text-anchor') || cs.textAnchor || 'start';
    var w = fs * 1.1, X = an === 'middle' ? x - w / 2 : an === 'end' ? x - w : x, db = el.getAttribute('dominant-baseline') || '';
    var Y = /middle|central/.test(db) ? y - w / 2 : y - w * 0.86;
    var im = document.createElementNS('http://www.w3.org/2000/svg', 'image');
    im.setAttribute('href', base + f + '.svg'); im.setAttribute('x', X); im.setAttribute('y', Y); im.setAttribute('width', w); im.setAttribute('height', w);
    if (el.getAttribute('transform')) im.setAttribute('transform', el.getAttribute('transform'));
    if (el.getAttribute('opacity')) im.setAttribute('opacity', el.getAttribute('opacity'));
    im.setAttribute('class', 'fe-svg'); el.parentNode.replaceChild(im, el);
  }
  function scan(r) {
    if (!NAMES || !r) return;
    var texts = r.querySelectorAll ? r.querySelectorAll('svg text') : []; for (var i = 0; i < texts.length; i++) doSvgText(texts[i]);
    var w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { var p = n.parentNode; while (p && p !== r) { if (SKIP[p.nodeName] || p.namespaceURI === 'http://www.w3.org/2000/svg' || (p.isContentEditable)) return NodeFilter.FILTER_REJECT; p = p.parentNode; } return /[←-⯿〰〽㊗㊙\ud83c-\ud83e#*0-9]/.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT; } });
    var list = [], n; while ((n = w.nextNode())) list.push(n); list.forEach(doText);
  }
  var busy = false, obs = new MutationObserver(function () { if (busy) return; busy = true; requestAnimationFrame(function () { obs.disconnect(); try { scan(root); } catch (e) {} busy = false; obs.observe(root, { childList: true, subtree: true, characterData: true }); }); });
  try {
    fetch(base + 'index.json').then(function (r) { return r.json(); }).then(function (a) { NAMES = {}; a.forEach(function (x) { NAMES[x] = 1; }); scan(root); obs.observe(root, { childList: true, subtree: true, characterData: true }); }).catch(function () {});
  } catch (e) {}
}
