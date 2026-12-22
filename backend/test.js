const assert = require('assert'), crypto = require('crypto'), make = require('./pay.js');
const subs = {}, seen = new Set(), calls = []; let now = Date.parse('2027-01-31T08:00:00Z');
const env = { secret: 'test-only', plans: { month: 'PLN_m', year: 'PLN_y' }, returnUrl: 'https://site/learn/?paid=1', origins: ['https://site'] };
const app = make(env, { now: () => now, verifyUser: async t => t === 'good' ? { uid: 'u1', email: 'a@b.c' } : null, getSub: async u => subs[u] || null, setSub: async (u, d) => { subs[u] = { ...subs[u], ...d }; },
  findByCustomer: async c => Object.keys(subs).find(u => c && subs[u].customer === c) || '', once: async id => !seen.has(id) && !!seen.add(id), paystack: async (m, p, b) => { calls.push([m, p, b]); return { amount: 9900, authorization_url: 'https://checkout', link: 'https://manage' }; } });
const call = async (path, body, h = {}, method = 'POST') => { const out = { h: {} }, raw = Buffer.from(JSON.stringify(body || {})); await app({ path, method, headers: h, body, rawBody: raw }, { set: (k, v) => { out.h[k] = v; }, status(s) { out.s = s; return this; }, json(j) { out.j = j; }, send() { } }); return out; };
const hook = (event, data, key = env.secret) => { const b = { event, data }; return call('/webhook', b, { 'x-paystack-signature': crypto.createHmac('sha512', key).update(JSON.stringify(b)).digest('hex') }); };
const day = x => new Date(x).toISOString().slice(0, 10);
(async () => {
  assert.equal((await call('/checkout', { plan: 'month' })).s, 401);
  assert.equal((await call('/checkout', { plan: 'month' }, { authorization: 'Bearer bad' })).s, 401);
  let r = await call('/checkout', { plan: 'month', uid: 'someone-else', amount: 1 }, { authorization: 'Bearer good', origin: 'https://site' });
  assert.equal(r.j.url, 'https://checkout'); assert.equal(r.h['Access-Control-Allow-Origin'], 'https://site'); assert.deepEqual(calls[1][2].metadata, { uid: 'u1', plan: 'month' }); assert.equal(calls[1][2].amount, 9900);
  assert.equal((await call('/checkout', {}, { origin: 'https://evil' })).h['Access-Control-Allow-Origin'], undefined);
  const pay = (ref, paid, extra) => ({ status: 'success', reference: ref, paid_at: paid, customer: { customer_code: 'C1' }, plan: { plan_code: 'PLN_m' }, ...extra });
  assert.equal((await hook('charge.success', pay('r1', '2027-01-31T08:00:00Z', { metadata: { uid: 'u1' } }), 'wrong')).s, 401); assert.equal(subs.u1, undefined);
  assert.equal((await hook('subscription.create', { subscription_code: 'S1', customer: { customer_code: 'C1' } })).s, 503); // arrives early: Paystack sends it again
  await hook('charge.success', pay('r1', '2027-01-31T08:00:00Z', { metadata: { uid: 'u1' } })); assert.equal(day(subs.u1.until), '2027-02-28'); assert.equal(subs.u1.status, 'active');
  await hook('charge.success', pay('r1', '2027-01-31T08:00:00Z', { metadata: { uid: 'u1' } })); assert.equal(day(subs.u1.until), '2027-02-28'); // sent twice, counted once
  await hook('subscription.create', { subscription_code: 'S1', customer: { customer_code: 'C1' } }); assert.equal(subs.u1.sub, 'S1');
  assert.equal((await call('/checkout', {}, { authorization: 'Bearer good' })).s, 409); // no paying twice
  await hook('charge.success', pay('r2', '2027-02-28T07:00:00Z')); assert.equal(day(subs.u1.until), '2027-03-28'); // renewal, matched by customer
  await hook('invoice.payment_failed', { customer: { customer_code: 'C1' }, subscription: { subscription_code: 'S1' } }); assert.equal(subs.u1.status, 'late');
  await hook('subscription.not_renew', { subscription_code: 'OLD', customer: { customer_code: 'C1' } }); assert.equal(subs.u1.status, 'late');
  await hook('subscription.not_renew', { subscription_code: 'S1', customer: { customer_code: 'C1' } }); assert.equal(subs.u1.status, 'cancelled'); assert.equal(day(subs.u1.until), '2027-03-28');
  assert.equal((await call('/manage', {}, { authorization: 'Bearer good' })).j.url, 'https://manage');
  subs.own = { plan: 'owner', customer: 'C9' }; await hook('subscription.disable', { customer: { customer_code: 'C9' } }); assert.deepEqual(subs.own, { plan: 'owner', customer: 'C9' });
  await hook('charge.success', { status: 'success', reference: 'x', customer: { customer_code: 'C1' }, metadata: { uid: 'u2' } }); assert.equal(subs.u2, undefined); // a once-off payment gives nothing
  assert.equal(day(make.addTime('2028-02-29T00:00:00Z', 'year')), '2029-02-28');
  console.log('payments: all checks passed');
})().catch(e => { console.error(e); process.exit(1); });
