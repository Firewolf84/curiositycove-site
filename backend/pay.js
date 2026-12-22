/* Curiosity Cove payments (Paystack subscriptions). Everything the server decides is in here, with no network or
   database of its own, so test.js can check it. index.js connects it to Firebase and Paystack.
   Routes: POST /checkout {plan} · POST /manage · POST /webhook (Paystack only)
   Result: Firestore subs/{uid} {status, plan, until, customer, sub, last}. The app only ever reads that document. */
const crypto = require('crypto');
const DAY = 864e5;
const addTime = (from, plan) => { const d = new Date(from), day = d.getUTCDate(), n = plan === 'year' ? 12 : 1;
  d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() + n);
  d.setUTCDate(Math.min(day, new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate())); return d; };
const signed = (raw, sig, secret) => { if (!secret || !sig) return false; const a = Buffer.from(crypto.createHmac('sha512', secret).update(raw).digest('hex')), b = Buffer.from(String(sig)); return a.length === b.length && crypto.timingSafeEqual(a, b); };

/* env: {secret, plans: {month, year}, returnUrl, origins[]}; io: {verifyUser(token), getSub(uid), setSub(uid, data), findByCustomer(code), once(id), paystack(method, path, body), now()} */
module.exports = (env, io) => {
  const planOf = code => code && code === env.plans.year ? 'year' : code && code === env.plans.month ? 'month' : '';
  const user = async req => { const m = /^Bearer (.+)$/.exec(req.headers.authorization || ''); return m ? io.verifyUser(m[1]) : null; };
  async function checkout(req) {
    const u = await user(req); if (!u) return [401, { error: 'sign in first' }]; if (!u.email) return [400, { error: 'no email' }];
    const plan = req.body && req.body.plan === 'year' && env.plans.year ? 'year' : 'month', cur = await io.getSub(u.uid);
    if (cur && (cur.plan === 'owner' || (cur.status === 'active' && +new Date(cur.until) > io.now()))) return [409, { error: 'already subscribed' }];
    const info = await io.paystack('GET', '/plan/' + encodeURIComponent(env.plans[plan]));
    const r = await io.paystack('POST', '/transaction/initialize', { email: u.email, amount: info.amount, currency: 'ZAR', plan: env.plans[plan], callback_url: env.returnUrl, metadata: { uid: u.uid, plan } });
    return [200, { url: r.authorization_url }]; }
  async function manage(req) {
    const u = await user(req); if (!u) return [401, { error: 'sign in first' }]; const cur = await io.getSub(u.uid);
    if (!cur || !cur.sub) return [404, { error: 'no subscription' }];
    const r = await io.paystack('GET', '/subscription/' + encodeURIComponent(cur.sub) + '/manage/link'); return [200, { url: r.link }]; }
  async function webhook(req) {
    if (!signed(req.rawBody, req.headers['x-paystack-signature'], env.secret)) return [401, { error: 'bad signature' }];
    const e = JSON.parse(req.rawBody.toString('utf8')), d = e.data || {}, cust = (d.customer && d.customer.customer_code) || '', code = (d.plan && d.plan.plan_code) || (typeof d.plan === 'string' ? d.plan : '');
    const meta = typeof d.metadata === 'object' && d.metadata ? d.metadata : {};
    if (e.event === 'charge.success') {
      const plan = planOf(code); if (!plan || d.status !== 'success') return [200, { ok: 'not a subscription' }];
      const uid = meta.uid || await io.findByCustomer(cust); if (!uid) return [200, { ok: 'unknown customer' }];
      if (!await io.once('charge-' + (d.reference || d.id))) return [200, { ok: 'already counted' }];
      const cur = await io.getSub(uid) || {}; if (cur.plan === 'owner') return [200, { ok: 'owner' }];
      const paid = +new Date(d.paid_at || d.paidAt || io.now()), left = +new Date(cur.until || 0), from = left > paid && left - paid < 7 * DAY ? left : paid; // an early renewal adds to the time left
      await io.setSub(uid, { status: 'active', plan, until: addTime(from, plan), customer: cust, last: new Date(paid) });
      return [200, { ok: 'paid' }]; }
    const uid = await io.findByCustomer(cust);
    if (e.event === 'subscription.create') { if (!uid) return [503, { error: 'payment not recorded yet, try again' }]; await io.setSub(uid, { sub: d.subscription_code, status: 'active' }); return [200, { ok: 'linked' }]; }
    if (!uid) return [200, { ok: 'unknown customer' }];
    const cur = await io.getSub(uid) || {}, code2 = d.subscription_code || (d.subscription && d.subscription.subscription_code) || '';
    if (cur.plan === 'owner' || (cur.sub && code2 && cur.sub !== code2)) return [200, { ok: 'ignored' }];
    if (e.event === 'subscription.not_renew' || e.event === 'subscription.disable') { await io.setSub(uid, { status: 'cancelled' }); return [200, { ok: 'cancelled, open until paid time ends' }]; }
    if (e.event === 'invoice.payment_failed') { await io.setSub(uid, { status: 'late' }); return [200, { ok: 'late' }]; }
    return [200, { ok: 'ignored' }]; }
  return async (req, res) => {
    const o = req.headers.origin || ''; if (env.origins.indexOf(o) >= 0) { res.set('Access-Control-Allow-Origin', o); res.set('Vary', 'Origin'); }
    res.set('Access-Control-Allow-Headers', 'Authorization, Content-Type'); res.set('Access-Control-Allow-Methods', 'POST');
    if (req.method === 'OPTIONS') return res.status(204).send('');
    const h = { '/checkout': checkout, '/manage': manage, '/webhook': webhook }[req.path]; if (!h || req.method !== 'POST') return res.status(404).json({ error: 'not found' });
    try { const [st, body] = await h(req); return res.status(st).json(body); }
    catch (err) { console.error(req.path, err && err.message); return res.status(500).json({ error: 'try again' }); } };
};
module.exports.addTime = addTime;
