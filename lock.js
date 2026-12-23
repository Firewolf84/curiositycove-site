/* Curiosity Cove: closed while it is being prepared. Only the owner's account can open the app and the games.
   Every page has a small check in its head (tools/lock_pages.py puts it there). If this device is not signed in as the
   owner, that check stops the page from running and this file shows the closed page with a sign-in form.
   A sign-in lasts for one visit. It ends when Curiosity Cove is closed, after 30 minutes away, or with the Sign out button.
   The owner's email is kept here only as a fingerprint (SHA-256). The email must be confirmed before anything opens. */
(function () {
  'use strict';
  var ALLOW = ['55631d57557102c6941f9a394ee16f2fc431dd8409530a22abeda54b25d3f0cc'];
  var KEY = 'AIzaSyDtk8FEvwMo8xjieuy-VL2gLFZ68MF_ruM', ID = 'https://identitytoolkit.googleapis.com/v1/accounts:';
  var AK = 'curiositycove_acct', LK = 'curiositycove_lock';
  function get(k) { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } }
  function put(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  var AWAY = 18e5; /* 30 minutes */
  function num(k) { try { return +localStorage.getItem(k) || 0; } catch (e) { return 0; } }
  function isOpen() { var a = get(AK), l = get(LK), t = ''; try { t = sessionStorage.getItem('cc_open'); } catch (e) { }
    return !!(a.rt && a.uid && l.ok === 1 && l.uid === a.uid && t === String(l.t) && Date.now() - num('cc_seen') < AWAY); }
  function mark() { try { var n = String(Date.now()); localStorage.setItem('cc_beat', n); if (document.visibilityState !== 'hidden') localStorage.setItem('cc_seen', n); } catch (e) { } }

  if (window.CC_OK) { /* open: ask again when the visit is over or the owner signed out in another tab */
    if (!isOpen()) { /* a page kept from before this rule: join a visit that is going on in another tab, or end the old sign-in */
      var l0 = get(LK), a0 = get(AK);
      if (Date.now() - num('cc_beat') < 7e4) { try { sessionStorage.setItem('cc_open', String(l0.t)); } catch (e) { } }
      if (!isOpen()) { delete a0.rt; delete a0.tok; put(AK, a0); try { localStorage.removeItem(LK); } catch (e) { } location.reload(); return; } }
    var gone = false, tick = function () { if (gone) return; if (isOpen()) mark(); else location.reload(); };
    mark(); setInterval(tick, 3000); document.addEventListener('visibilitychange', tick);
    addEventListener('pageshow', function (e) { gone = false; if (e.persisted) tick(); });
    addEventListener('pagehide', function () { gone = true; try { localStorage.setItem('cc_beat', '0'); } catch (e) { } });
    /* a sign-out button on every page; the app has its own, and saves the children's progress first */
    var src = (document.currentScript || {}).src || '', root = src.replace(/lock\.js.*$/, '');
    if (root) window.CC_OUT = root + 'learn/#signout'; /* a page with its own button uses this address */
    if (root && location.pathname.indexOf('/learn/') < 0) addEventListener('DOMContentLoaded', function () {
      if (document.body.hasAttribute('data-cc-out')) return;
      var slot = document.getElementById('cc-out'), b = document.createElement('a'); b.href = root + 'learn/#signout'; b.textContent = 'Sign out';
      b.style.cssText = 'display:inline-block;box-sizing:border-box;min-height:44px;padding:9px 18px;font:700 16px/1.4 Nunito,system-ui,sans-serif;color:#3D2A45;background:#fff;border:2px solid #B9A6BF;border-radius:12px;text-decoration:none';
      if (!slot) { slot = document.createElement('div'); slot.id = 'cc-out'; slot.style.cssText = 'text-align:center;padding:12px 16px 24px;clear:both'; document.body.appendChild(slot); }
      slot.appendChild(b); });
    return;
  }

  function print(s) { return Promise.resolve().then(function () { return crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); }).then(function (b) {
    return Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }); }
  function allowed(email) { return print(String(email || '').trim().toLowerCase()).then(function (h) { return ALLOW.indexOf(h) >= 0; }); }
  function call(ep, body) { return fetch(ID + ep + '?key=' + KEY, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw new Error((j.error && j.error.message) || 'error ' + r.status); return j; }); }); }
  function words(e) { var c = String((e && e.message) || e);
    if (/EMAIL_EXISTS/.test(c)) return 'There is already an account with this email. Use Sign in.';
    if (/EMAIL_NOT_FOUND|INVALID_PASSWORD|INVALID_LOGIN_CREDENTIALS/.test(c)) return 'That email and password don\u2019t match an account. If you have not made your account yet, tap \u201cFirst time here\u201d.';
    if (/WEAK_PASSWORD/.test(c)) return 'Use a password of at least 8 characters.';
    if (/TOO_MANY/.test(c)) return 'Too many tries. Wait a few minutes, then try again.';
    if (/OPERATION_NOT_ALLOWED|PASSWORD_LOGIN_DISABLED|CONFIGURATION_NOT_FOUND/.test(c)) return 'Email sign-in is not switched on yet in Firebase (Authentication, Sign-in method, Email/Password).';
    if (/Failed to fetch|NetworkError|Load failed/i.test(c)) return 'No internet connection. Try again when you are online.';
    return 'Something went wrong (' + c.slice(0, 60) + '). Try again.'; }

  var CLOSED = 'That account can\u2019t open Curiosity Cove yet.', view = 'closed', msg = '', good = '', email = get(AK).email || get(AK).lastEmail || '', sess = null, busy = false, box;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function field(id, label, type, ac, v) { return '<label for="' + id + '">' + label + '</label><input id="' + id + '" type="' + type + '" autocomplete="' + ac + '" value="' + esc(v || '') + '"' + (type === 'email' ? ' autocapitalize="off" spellcheck="false"' : '') + '>'; }
  function draw() { var note = (msg ? '<p class="bad" role="alert">' + esc(msg) + '</p>' : '') + (good ? '<p class="ok" role="status">' + esc(good) + '</p>' : ''), d = busy ? ' disabled' : '', h;
    if (view === 'closed') h = '<h1>We\u2019re getting ready to open</h1><p>Curiosity Cove is closed while we finish it. Please check back soon.</p>' + note + '<button class="b2" data-v="in">Owner sign in</button>';
    else if (view === 'verify') h = '<h1>Confirm your email</h1><p>We sent a link to ' + esc(email) + '. Open it, then come back here. Check the spam folder too.</p>' + note + '<button class="b1"' + d + ' data-v="again">I\u2019ve opened the link</button><button class="b2"' + d + ' data-v="send">Send it again</button>';
    else if (view === 'reset') h = '<h1>Reset your password</h1><form>' + field('cl-e', 'Email', 'email', 'email', email) + note + '<button class="b1"' + d + '>Email me a link</button></form><button class="b3" data-v="in">Back to sign in</button>';
    else h = '<h1>' + (view === 'up' ? 'Make your account' : 'Owner sign in') + '</h1><form>' + field('cl-e', 'Email', 'email', 'username', email) + field('cl-p', view === 'up' ? 'Choose a password (at least 8 characters)' : 'Password', 'password', view === 'up' ? 'new-password' : 'current-password') +
      (view === 'up' ? '<p class="s">Your email and your children\u2019s first names, grades and progress are saved online in Google Firebase, so they show on every device where you sign in. Children already on this device are added to the account.</p>' : '') + note +
      '<button class="b1"' + d + '>' + (busy ? 'One moment\u2026' : view === 'up' ? 'Agree and make my account' : 'Sign in') + '</button></form>' +
      (view === 'up' ? '<button class="b3" data-v="in">I already have an account</button>' : '<button class="b3" data-v="up">First time here: make my account</button><button class="b3" data-v="reset">Forgot your password?</button>');
    box.innerHTML = '<div class="c">' + h + '</div>'; }
  function set(v, m, g) { view = v; msg = m || ''; good = g || ''; busy = false; draw(); }
  function visit(t) { try { sessionStorage.setItem('cc_open', String(t)); localStorage.setItem('cc_seen', String(t)); localStorage.setItem('cc_beat', String(t)); return true; } catch (e) { return false; } }
  /* another family signs in on this device: put the first family's children aside under their own account, never mix them */
  var DK = 'curiositycove_v1', ST = 'cc_kept_';
  function kids() { var d = get(DK); return !!(d.profiles && d.profiles.length); }
  function swap(old, now) { var L = localStorage; if (old && kids()) { L.setItem(ST + old, L.getItem(DK)); L.removeItem(DK); }
    var k = L.getItem(ST + now); if (k && !kids()) { L.setItem(DK, k); L.removeItem(ST + now); } }
  function keep(j) { var now = Date.now(), a = get(AK), same = a.uid === j.localId; if (!same) { swap(a.uid, j.localId); a = {}; } a.uid = j.localId; a.email = j.email || email; a.tok = j.idToken; a.rt = j.refreshToken; a.exp = Date.now() + (+j.expiresIn || 3600) * 1000; a.err = '';
    if (!same) { a.sig = {}; a.known = []; } if (!put(AK, a) || !put(LK, { uid: j.localId, ok: 1, t: now }) || !visit(now)) throw new Error('this browser is not saving anything; private browsing may be on'); location.reload(); }
  /* the account itself says which email it has and whether that email was confirmed */
  function verify(j, send) { sess = j; return call('lookup', { idToken: j.idToken }).then(function (r) { var u = (r.users || [])[0] || {}; email = u.email || email;
    return allowed(u.email).then(function (ok) { if (!ok) return set('closed', CLOSED); if (u.emailVerified) { j.email = u.email; return keep(j); }
      if (!send) return set('verify', 'The email is not confirmed yet. Open the link we sent, then try again.');
      return call('sendOobCode', { requestType: 'VERIFY_EMAIL', idToken: j.idToken }).then(function () { set('verify'); }, function (e) { set('verify', words(e)); }); }); }); }
  function fail(v) { return function (e) { set(v, words(e)); }; }
  function submit() { if (busy) return; var e = (document.getElementById('cl-e') || {}).value || '', p = (document.getElementById('cl-p') || {}).value || '', v = view; email = e.trim().toLowerCase();
    if (!email || (v !== 'reset' && !p)) return set(v, v === 'reset' ? 'Type your email.' : 'Type your email and password.');
    if (v === 'up' && p.length < 8) return set(v, 'Use a password of at least 8 characters.');
    busy = true; msg = good = ''; draw();
    allowed(email).then(function (ok) { if (!ok) return set('closed', CLOSED);
      if (v === 'reset') return call('sendOobCode', { requestType: 'PASSWORD_RESET', email: email }).then(function () { set('in', '', 'If there is an account for that email, a link is on its way.'); });
      return call(v === 'up' ? 'signUp' : 'signInWithPassword', { email: email, password: p, returnSecureToken: true }).then(function (j) { return verify(j, true); }); }).catch(fail(v)); }
  function start() { document.body.innerHTML = '<div id="cc-lock-box"></div>'; document.title = 'Curiosity Cove'; box = document.getElementById('cc-lock-box');
    var st = document.createElement('style'); st.textContent = 'html,body{margin:0;min-height:100%;background:#FDF8F3}#cc-lock-box{min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px 16px;box-sizing:border-box;font:18px/1.5 Nunito,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#3D2A45}#cc-lock-box *{box-sizing:border-box}#cc-lock-box .c{width:100%;max-width:420px}#cc-lock-box h1{font:600 32px/1.15 Fredoka,Nunito,system-ui,sans-serif;margin:0 0 10px;color:#3D2A45}#cc-lock-box p{margin:0 0 16px}#cc-lock-box .s{font-size:15px;margin:14px 0 0;color:#5E4B66}#cc-lock-box label{display:block;font-weight:700;font-size:16px;margin:14px 0 4px}#cc-lock-box input{width:100%;min-height:50px;font:inherit;padding:10px 14px;border:2px solid #B9A6BF;border-radius:12px;background:#fff;color:inherit}#cc-lock-box button{display:block;width:100%;min-height:50px;font:inherit;font-weight:800;border-radius:14px;cursor:pointer;margin:14px 0 0;padding:10px 16px}#cc-lock-box .b1{background:#3F6B53;color:#fff;border:0}#cc-lock-box .b2{background:#fff;color:#3D2A45;border:2px solid #B9A6BF}#cc-lock-box .b3{background:none;border:0;color:#5E4B66;text-decoration:underline;font-weight:600;font-size:16px;min-height:44px;margin-top:4px}#cc-lock-box button:disabled{opacity:.6}#cc-lock-box :focus-visible{outline:3px solid #E07A3F;outline-offset:2px}#cc-lock-box .bad{color:#A3271C;margin:14px 0 0}#cc-lock-box .ok{color:#2F5440;margin:14px 0 0}'; document.head.appendChild(st);
    box.addEventListener('submit', function (e) { e.preventDefault(); submit(); });
    box.addEventListener('click', function (e) { var b = e.target.closest('button[data-v]'); if (!b || busy) return; var v = b.dataset.v;
      if (v === 'again') { busy = true; draw(); return verify(sess, false).catch(fail('verify')); }
      if (v === 'send') { busy = true; draw(); return call('sendOobCode', { requestType: 'VERIFY_EMAIL', idToken: sess.idToken }).then(function () { set('verify', '', 'Sent again.'); }, fail('verify')); }
      var i = document.getElementById('cl-e'); if (i) email = i.value.trim(); set(v); });
    var a = get(AK), out = false; /* the last visit is over: forget its sign-in and ask for the password again. The children's work on this device stays. */
    if (a.rt || a.tok) { delete a.rt; delete a.tok; delete a.exp; put(AK, a); }
    try { localStorage.removeItem(LK); out = sessionStorage.getItem('cc_out') === '1'; sessionStorage.removeItem('cc_out'); sessionStorage.removeItem('cc_open'); } catch (e) { }
    if (out) set('in', '', 'You\u2019re signed out.'); else set(email || /^#sign(in|up)$/.test(location.hash) ? 'in' : 'closed'); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
