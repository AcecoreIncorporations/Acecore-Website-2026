import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { buildPaymentOrder, validatePayment, initializePayment, verifyPayment, paymentWebhook, verifyWebhookSignature } from '../src/services/paymentService.js';
import { getQuotePackages, getQuoteReceiptAddOns } from '../../frontend/src/data/requestQuote.js';
const input = { packageId: 'prime-solar', expectedTotal: 3280000, paymentPlan: 'full', paymentMethod: 'card', email: 'buyer@example.com', customerName: 'Test Buyer', address: 'Test address', facilityType: 'bungalow', state: 'rivers' };
const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'acecore-payments-'));
const savedEnvironment = { ...process.env };
const originalFetch = globalThis.fetch;
try {
  process.env.PAYSTACK_SECRET_KEY = 'sk_test_mock';
  process.env.PAYSTACK_SITE_URL = 'http://localhost:5173';
  process.env.PAYSTACK_ORDER_DIR = directory;
  process.env.PAYSTACK_WEBHOOK_SECRET = '';
  const raw = '{"event":"ping"}';
  const sign = (key, value) => createHmac('sha512', key).update(value).digest('hex');
  assert.equal(verifyWebhookSignature(raw, { 'x-paystack-signature': sign('sk_test_mock', raw) }), true);
  assert.equal(verifyWebhookSignature(raw + ' ', { 'x-paystack-signature': sign('sk_test_mock', raw) }), false);
  assert.equal(verifyWebhookSignature(raw, {}), false);
  process.env.PAYSTACK_WEBHOOK_SECRET = 'whsec_mock';
  const header = `t=1000,v1=whk_mock:${sign('whsec_mock', '1000.' + raw)}`;
  assert.equal(verifyWebhookSignature(raw, { 'paystack-signature': header }, 1000), true);
  assert.equal(verifyWebhookSignature(raw, { 'paystack-signature': header }, 1400), false);
  assert.equal(verifyWebhookSignature(raw, { 'x-paystack-signature': sign('sk_test_mock', raw) }), false);
  const order = buildPaymentOrder(input);
  assert.equal(order.payment.amount, 328000000);
  const deposit = buildPaymentOrder({ ...input, paymentPlan: 'deposit' });
  assert.equal(deposit.payment.amount, 229600000);
  assert.equal(deposit.payment.remainingBalance, 98400000);
  for (const patch of [{ expectedTotal: 1 }, { packageId: '../bad' }, { paymentPlan: 'free' }, { email: 'invalid' }, { facilityType: {} }]) assert.throws(() => buildPaymentOrder({ ...input, ...patch }));
  for (const item of getQuotePackages()) {
    for (const facilityType of ['bungalow', 'duplex', 'storyBuilding', 'warehouse', 'other']) {
      for (const state of ['rivers', 'abia', 'lagos', 'kano', 'fct']) {
        const extras = getQuoteReceiptAddOns(item.config, facilityType, state).reduce((sum, row) => sum + (Number(row.total.replace(/[^\d]/g, '')) || 0), 0);
        const result = buildPaymentOrder({ ...input, packageId: item.id, facilityType, state, expectedTotal: item.amount + extras });
        assert.equal(result.payment.amount, (item.amount + extras) * 100);
      }
    }
  }
  const transaction = { status: 'success', reference: order.payment.reference, currency: 'NGN', amount: order.payment.amount, domain: 'test', customer: { email: input.email }, paid_at: '2026-11-14T10:00:00Z', id: 1234 };
  assert.equal(validatePayment(order, transaction).payment.status, 'success');
  for (const patch of [{ status: 'pending' }, { status: 'failed' }, { amount: 1 }, { currency: 'USD' }, { domain: 'live' }, { reference: 'wrong' }, { customer: { email: 'wrong@example.com' } }]) assert.throws(() => validatePayment(order, { ...transaction, ...patch }));
  let initialized;
  let remoteStatus = 'success';
  let requests = 0;
  globalThis.fetch = async (url, options) => {
    requests++;
    assert.equal(options.headers.Authorization, 'Bearer sk_test_mock');
    if (url.endsWith('/initialize')) {
      initialized = JSON.parse(options.body);
      assert.equal(initialized.amount, 229600000);
      assert.deepEqual(initialized.channels, ['bank_transfer']);
      assert.equal(initialized.callback_url, 'http://localhost:5173/checkout?payment=return');
      return { ok: true, json: async () => ({ status: true, data: { authorization_url: 'https://checkout.paystack.com/mock' } }) };
    }
    return { ok: true, json: async () => ({ status: true, data: { ...transaction, status: remoteStatus, reference: initialized.reference, amount: initialized.amount } }) };
  };
  const started = await initializePayment({ ...input, paymentPlan: 'deposit', paymentMethod: 'bank-transfer' });
  const file = path.join(directory, `${started.reference}.json`);
  assert.equal(JSON.parse(fs.readFileSync(file)).status, 'pending');
  assert.equal(fs.statSync(file).mode & 0o777, 0o600);
  remoteStatus = 'pending';
  await assert.rejects(verifyPayment(started.reference));
  assert.equal(JSON.parse(fs.readFileSync(file)).status, 'pending');
  remoteStatus = 'success';
  await paymentWebhook({ event: 'charge.success', data: { reference: started.reference, amount: 1 } });
  const paid = await verifyPayment(started.reference);
  assert.equal(paid.payment.status, 'success');
  assert.equal(paid.payment.amount, 229600000);
  assert.equal((await verifyPayment(started.reference)).orderId, paid.orderId);
  assert.equal(fs.readdirSync(directory).length, 1);
  await assert.rejects(verifyPayment('../outside'));
  const beforeUnknown = requests;
  await paymentWebhook({ event: 'charge.success', data: { reference: `acecore-${'f'.repeat(48)}` } });
  assert.equal(requests, beforeUnknown);
  console.log('Payment checks passed: catalog parity, deposits, tampering, pending payments, persistence, webhook verification and repeat callbacks.');
} finally {
  globalThis.fetch = originalFetch;
  process.env = savedEnvironment;
  fs.rmSync(directory, { recursive: true, force: true });
}
