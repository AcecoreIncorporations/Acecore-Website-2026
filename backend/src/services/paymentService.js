import fs from 'node:fs';
import path from 'node:path';
import { randomBytes, createHmac, timingSafeEqual } from 'node:crypto';
import { loadEnvFile } from './emailService.js';

const catalog = JSON.parse(fs.readFileSync(new URL('../../../frontend/public/api/payment-catalog.json', import.meta.url), 'utf8'));
const defaultDirectory = new URL('../../data/orders/', import.meta.url);
export class PaymentInputError extends Error {}

export function buildPaymentOrder(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new PaymentInputError('Invalid payment request.');
  const item = catalog.packages.find((item) => item.id === input.packageId);
  if (!item) throw new PaymentInputError('Select a valid Powercell configuration.');
  if (!['full', 'deposit'].includes(input.paymentPlan) || !['card', 'bank-transfer'].includes(input.paymentMethod)) throw new PaymentInputError('Select a valid payment plan and method.');
  for (const key of ['email', 'customerName', 'address', 'facilityType', 'state', 'orderNote']) {
    if (input[key] !== undefined && typeof input[key] !== 'string') throw new PaymentInputError('Invalid customer details.');
  }
  const email = (input.email || '').trim();
  const name = (input.customerName || '').trim();
  const address = (input.address || '').trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || !name || name.length > 200 || !address || address.length > 1000 || (input.orderNote || '').length > 2000) throw new PaymentInputError('Enter a valid email, name and delivery address.');
  const materials = item.config === 'solar' ? (Object.hasOwn(catalog.materials, input.facilityType) ? catalog.materials[input.facilityType] : catalog.defaultMaterials) : catalog.defaultMaterials;
  const logistics = Object.hasOwn(catalog.logistics, input.state) ? catalog.logistics[input.state] : catalog.defaultLogistics;
  const total = item.amount + materials + logistics;
  const due = input.paymentPlan === 'deposit' ? Math.round(total * 0.7) : total;
  if (input.expectedTotal !== total) throw new PaymentInputError('Pricing has changed. Refresh your quote before paying.');
  return {
    orderId: `AC-${randomBytes(16).toString('hex')}`, createdAt: new Date().toISOString(), status: 'pending', email,
    orderNote: (input.orderNote || '').trim(),
    product: { id: item.model, packageId: item.id, name: item.name, quantity: 1, quantityValue: '1 unit', configuration: item.config, amount: total },
    delivery: { address, customerName: name, state: input.state || '', shippingMethod: 'Standard delivery' },
    payment: { reference: `acecore-${randomBytes(24).toString('hex')}`, status: 'pending', currency: 'NGN', amount: due * 100, total: total * 100, remainingBalance: (total - due) * 100, plan: input.paymentPlan, method: input.paymentMethod },
  };
}

export function validatePayment(order, transaction, secret = process.env.PAYSTACK_SECRET_KEY || '') {
  if (transaction.status !== 'success' || transaction.reference !== order.payment.reference || transaction.currency !== 'NGN' || transaction.amount !== order.payment.amount || transaction.domain !== (secret.startsWith('sk_live_') ? 'live' : 'test') || transaction.customer?.email?.toLowerCase() !== order.email.toLowerCase()) {
    throw new Error('Payment is pending, unsuccessful, or does not match this order.');
  }
  return { ...order, status: 'received', payment: { ...order.payment, status: 'success', mode: transaction.domain, paidAt: transaction.paid_at, transactionId: String(transaction.id) } };
}

async function paystackRequest(endpoint, payload) {
  loadEnvFile();
  const key = process.env.PAYSTACK_SECRET_KEY || '';
  if (!/^sk_(test|live)_/.test(key)) throw new Error('Payment service is not configured.');
  const response = await fetch(`https://api.paystack.co${endpoint}`, {
    method: payload ? 'POST' : 'GET',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: payload ? JSON.stringify(payload) : undefined,
    signal: AbortSignal.timeout(30000),
  });
  const result = await response.json();
  if (!response.ok || !result.status || !result.data) throw new Error('Unable to contact Paystack.');
  return result.data;
}

function orderFile(reference) {
  if (typeof reference !== 'string' || !/^acecore-[a-f0-9]{48}$/.test(reference)) throw new PaymentInputError('Invalid payment reference.');
  const directory = process.env.PAYSTACK_ORDER_DIR || defaultDirectory;
  fs.mkdirSync(directory, { recursive: true, mode: 0o700 });
  const real = fs.realpathSync(directory);
  const publicRoot = path.resolve(new URL('../../../frontend/', import.meta.url).pathname);
  if (real === publicRoot || real.startsWith(publicRoot + path.sep)) throw new Error('Order storage must be outside the public website directory.');
  return path.join(real, `${reference}.json`);
}

function saveOrder(order) {
  const file = orderFile(order.payment.reference);
  const temporary = `${file}.${randomBytes(8).toString('hex')}.tmp`;
  fs.writeFileSync(temporary, JSON.stringify(order), { mode: 0o600 });
  fs.renameSync(temporary, file);
}

export async function initializePayment(input) {
  loadEnvFile();
  const origin = (process.env.PAYSTACK_SITE_URL || 'http://localhost:5173').replace(/\/$/, '');
  if (!/^https?:\/\/[^/]+$/.test(origin) || ((process.env.PAYSTACK_SECRET_KEY || '').startsWith('sk_live_') && !origin.startsWith('https://'))) throw new Error('Configure PAYSTACK_SITE_URL.');
  const order = buildPaymentOrder(input);
  saveOrder(order);
  const result = await paystackRequest('/transaction/initialize', {
    email: order.email, amount: order.payment.amount, currency: 'NGN', reference: order.payment.reference,
    callback_url: `${origin}/checkout?payment=return`, channels: [order.payment.method === 'card' ? 'card' : 'bank_transfer'],
    metadata: { order_id: order.orderId, payment_plan: order.payment.plan, cancel_action: `${origin}/checkout` },
  });
  if (!result.authorization_url?.startsWith('https://checkout.paystack.com/')) throw new Error('Invalid Paystack checkout response.');
  return { authorizationUrl: result.authorization_url, reference: order.payment.reference };
}

export async function verifyPayment(reference) {
  const file = orderFile(reference);
  if (!fs.existsSync(file)) throw new PaymentInputError('Payment reference was not found.');
  const order = JSON.parse(fs.readFileSync(file, 'utf8'));
  const transaction = await paystackRequest(`/transaction/verify/${encodeURIComponent(reference)}`);
  const verified = validatePayment(order, transaction);
  saveOrder(verified);
  return verified;
}

export function verifyWebhookSignature(raw, headers, now = Math.floor(Date.now() / 1000)) {
  const modern = headers['paystack-signature'];
  const signingSecret = process.env.PAYSTACK_WEBHOOK_SECRET || '';
  const matches = (expected, actual) => typeof actual === 'string' && /^[a-f0-9]{128}$/.test(actual) && timingSafeEqual(Buffer.from(expected, 'hex'), Buffer.from(actual, 'hex'));
  if (modern !== undefined) {
    if (typeof modern !== 'string' || !signingSecret) return false;
    let timestamp;
    const signatures = [];
    for (const part of modern.split(',')) {
      const index = part.indexOf('=');
      const key = part.slice(0, index).trim();
      const value = part.slice(index + 1).trim();
      if (key === 't') {
        if (timestamp !== undefined || !/^\d+$/.test(value)) return false;
        timestamp = value;
      }
      if (key === 'v1') signatures.push(value.slice(value.indexOf(':') + 1));
    }
    if (timestamp === undefined || Math.abs(now - Number(timestamp)) > 300) return false;
    const expected = createHmac('sha512', signingSecret).update(`${timestamp}.${raw}`).digest('hex');
    return signatures.some((signature) => matches(expected, signature));
  }
  // Once a signing secret is configured, require the timestamped header.
  if (signingSecret || !process.env.PAYSTACK_SECRET_KEY) return false;
  return matches(createHmac('sha512', process.env.PAYSTACK_SECRET_KEY).update(raw).digest('hex'), headers['x-paystack-signature']);
}

export async function paymentWebhook(input) {
  // Untrusted events only trigger an independent, authenticated verification.
  const reference = input?.data?.reference;
  if (input?.event === 'charge.success' && typeof reference === 'string' && /^acecore-[a-f0-9]{48}$/.test(reference) && fs.existsSync(orderFile(reference))) await verifyPayment(reference);
}
