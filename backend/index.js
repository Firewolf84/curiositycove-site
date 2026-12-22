/* Cloud Function "pay". Settings (never in this file, this repository is public):
   secret  PAYSTACK_SECRET  · variables PLAN_MONTH, PLAN_YEAR (PLN_…), SITE (https://… of the website, ending in /) */
const functions = require('@google-cloud/functions-framework');
const { initializeApp } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const { getFirestore } = require('firebase-admin/firestore');
initializeApp({ projectId: process.env.PROJECT || 'curiosity-cove-1bd6b' });
const db = getFirestore(), SITE = process.env.SITE || 'https://firewolf84.github.io/curiositycove-site/';
const io = {
  now: () => Date.now(),
  verifyUser: t => getAuth().verifyIdToken(t).then(u => ({ uid: u.uid, email: u.email }), () => null),
  getSub: async uid => { const d = (await db.doc('subs/' + uid).get()).data(); return d ? { ...d, until: d.until && d.until.toDate ? d.until.toDate() : d.until } : null; },
  setSub: (uid, data) => db.doc('subs/' + uid).set(data, { merge: true }),
  findByCustomer: async c => { if (!c) return ''; const q = await db.collection('subs').where('customer', '==', c).limit(1).get(); return q.empty ? '' : q.docs[0].id; },
  once: id => db.doc('payEvents/' + String(id).replace(/\//g, '_')).create({ t: new Date() }).then(() => true, e => { if (e.code === 6) return false; throw e; }),
  paystack: async (method, path, body) => { const r = await fetch('https://api.paystack.co' + path, { method, headers: { Authorization: 'Bearer ' + process.env.PAYSTACK_SECRET, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    const j = await r.json().catch(() => ({})); if (!r.ok || !j.status) throw new Error('paystack ' + r.status + ' ' + (j.message || '')); return j.data; }
};
functions.http('pay', require('./pay.js')({ secret: process.env.PAYSTACK_SECRET, plans: { month: process.env.PLAN_MONTH, year: process.env.PLAN_YEAR }, returnUrl: SITE + 'learn/?paid=1', origins: [new URL(SITE).origin] }, io));
