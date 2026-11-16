import { apiEndpoint } from './apiEndpoint';

async function paymentRequest(action, payload) {
  const response = await fetch(import.meta.env.PROD ? apiEndpoint('payments', { action }) : apiEndpoint(`payments/${action}`), {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.success !== true) throw new Error(data.error || 'Payment service is unavailable. Please retry or contact support@acecore.tech.');
  return data;
}

export const initializePayment = (payload) => paymentRequest('initialize', payload);
export const verifyPayment = (reference) => paymentRequest('verify', { reference });
