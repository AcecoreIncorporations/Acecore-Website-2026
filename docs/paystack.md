# Paystack setup for WhoGoHost / cPanel

The checkout redirects customers to Paystack. The server calculates the amount in NGN kobo, persists the pending order, and verifies payment before confirming it. Both full payment and a 70% deposit are supported. The balance is recorded but is not automatically collected.

## Deploy and configure

1. Run `bash scripts/package-cpanel.sh` and upload/extract the archive into the domain's document root. Preserve your existing SMTP settings when replacing `api/config.php`.
2. In cPanel File Manager, edit the existing Paystack definitions in `public_html/api/config.php` (or supply the equivalent environment variables). Never put secret keys in frontend code or `VITE_` variables:

   ```php
   define('PAYSTACK_SECRET_KEY', 'sk_test_YOUR_KEY');
   define('PAYSTACK_WEBHOOK_SECRET', '');
   define('PAYSTACK_SITE_URL', 'https://acecore.tech');
   define('PAYSTACK_ORDER_DIR', '/home/YOUR_CPANEL_USERNAME/acecore-orders');
   ```

   Use the actual website origin, including `www` if applicable, with no trailing path. Start with a test key. No public key is needed for hosted checkout.
3. Create the private `acecore-orders` directory outside **all** public document roots and make it writable by PHP. The default suits a standard `/home/account/public_html` deployment; explicitly configure the absolute private path for subdomains or installations in subfolders. Back up this directory: it contains customer details and pending/paid orders. Do not include it in deployment archives or upload it into `public_html`.
4. In the Paystack dashboard, configure the webhook URL for the same mode as your key:

   `https://acecore.tech/api/payments.php?action=webhook`

   The default callback is set by the server to `https://acecore.tech/checkout?payment=return`. Paystack adds the reference. The production frontend calls PHP files directly. Apache rewrite rules included in the archive handle page URLs and also support the extensionless API aliases.
5. Webhooks support the legacy `x-paystack-signature` using the API secret. If a `whsec_` signing secret is enabled in your Paystack dashboard, set `PAYSTACK_WEBHOOK_SECRET` to that value. Once configured, the server requires the timestamped `Paystack-Signature` header and rejects old/missing signatures. It also independently verifies the transaction through Paystack before updating an order.
6. Ensure the host runs PHP 7.4+ with cURL enabled and outbound HTTPS access to `api.paystack.co`. The application requires HTTPS when using a live key. Card/bank transfer availability also depends on your Paystack account settings.

## Check before going live

- Complete a test card payment for both full payment and a 70% deposit. Check the confirmation amount and remaining balance.
- Test a failed/cancelled payment: it must not produce a confirmed order. Return to checkout and use “Check your previous payment” if payment was attempted.
- Refresh the callback and retry verification: the same reference must retain the same order ID.
- Send/resend a successful webhook from Paystack. Confirm its response and the private order file's `payment.status` is `success`, even when the buyer does not return to the site.
- Test a Paystack bank transfer using the test flow available on your account, then validate the live channel before offering it to customers.
- Switch to the live secret key, configure the live-mode webhook/signing secret, and verify a controlled live payment before launching.

The confirmation page is a customer receipt. Fulfillment should use the private server order record and Paystack dashboard, not browser session data. Paid orders contain `payment.mode`; `test` records must never be fulfilled. Payments do not automatically send a custom Acecore order email; Paystack customer receipt settings are managed in its dashboard.

## Prices and operations

`frontend/public/api/payment-catalog.json` is the server's payment catalog. It intentionally does not trust client amounts or the existing writable pricing API. Keep it aligned with displayed package prices, installation materials, and delivery charges when changing prices. The server rejects a mismatch before initializing payment. Price parity is checked by the automated payment tests.

Private order JSON files are named by their random payment reference. They include the delivery details, full total, amount paid, remaining balance, selected payment plan and Paystack transaction ID. Retry verification or resend a webhook to reconcile a pending payment. Keep these records through redeployments. Refund handling, balance-payment links, inventory and fulfillment automation are outside this integration.

## Local development

Set `PAYSTACK_SECRET_KEY=sk_test_...` and `PAYSTACK_SITE_URL=http://localhost:5173` in `backend/.env`, then run the Node API and Vite as usual. Node stores private orders in `backend/data/orders` by default. Localhost cannot receive public webhooks without an HTTPS tunnel; callback verification still works.

Run `cd backend && npm test`, plus `cd frontend && npm run build`. The payment suite uses mocked Paystack responses; it does not charge cards or prove live account configuration.

References: [Accept payments](https://paystack.com/docs/payments/accept-payments/), [Verify payments](https://paystack.com/docs/payments/verify-payments/), [Webhooks](https://paystack.com/docs/payments/webhooks/).
