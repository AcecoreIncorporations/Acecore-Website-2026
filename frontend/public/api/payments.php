<?php
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/payment-service.php';
header('Cache-Control: no-store');
handle_cors_preflight();
if ($_SERVER['REQUEST_METHOD'] !== 'POST') send_json_response(405, ['success' => false, 'error' => 'Method not allowed.']);
try {
    $raw = file_get_contents('php://input', false, null, 0, 16385);
    if (strlen($raw) > 16384) throw new InvalidArgumentException('Payment request is too large.');
    $action = $_GET['action'] ?? '';
    if ($action === 'webhook' && !payment_webhook_signature($raw, $_SERVER['HTTP_PAYSTACK_SIGNATURE'] ?? null, $_SERVER['HTTP_X_PAYSTACK_SIGNATURE'] ?? null)) {
        send_json_response(401, ['success' => false, 'error' => 'Invalid webhook signature.']);
    }
    $input = json_decode($raw, true, 512, JSON_THROW_ON_ERROR);
    if ($action === 'initialize') {
        $origin = rtrim(PAYSTACK_SITE_URL, '/');
        if (!filter_var($origin, FILTER_VALIDATE_URL) || !preg_match('#^https?://[^/]+$#', $origin) ||
            (strpos(PAYSTACK_SECRET_KEY, 'sk_live_') === 0 && strpos($origin, 'https://') !== 0)) {
            throw new RuntimeException('Configure PAYSTACK_SITE_URL before accepting payments.');
        }
        $catalog = json_decode(file_get_contents(__DIR__ . '/payment-catalog.json'), true, 512, JSON_THROW_ON_ERROR);
        $order = payment_order($input, $catalog);
        payment_save($order);
        $transaction = payment_request('/transaction/initialize', [
            'email' => $order['email'], 'amount' => $order['payment']['amount'], 'currency' => 'NGN',
            'reference' => $order['payment']['reference'], 'callback_url' => $origin . '/checkout?payment=return',
            'channels' => [$order['payment']['method'] === 'card' ? 'card' : 'bank_transfer'],
            'metadata' => ['order_id' => $order['orderId'], 'payment_plan' => $order['payment']['plan'], 'cancel_action' => $origin . '/checkout']
        ]);
        $url = $transaction['authorization_url'] ?? '';
        if (strpos($url, 'https://checkout.paystack.com/') !== 0) throw new RuntimeException('Invalid Paystack checkout response.');
        send_json_response(200, ['success' => true, 'authorizationUrl' => $url, 'reference' => $order['payment']['reference']]);
    }
    if ($action === 'verify') {
        $order = payment_verify($input['reference'] ?? '');
        send_json_response(200, ['success' => true, 'order' => $order]);
    }
    if ($action === 'webhook') {
        // Treat events as untrusted hints. Authentication and amount checks happen
        // through Paystack's secret-authenticated Verify API before any order update.
        if (($input['event'] ?? '') === 'charge.success') {
            $reference = $input['data']['reference'] ?? '';
            if (is_string($reference) && preg_match('/^acecore-[a-f0-9]{48}$/D', $reference) && is_file(payment_file($reference))) payment_verify($reference);
        }
        send_json_response(200, ['success' => true]);
    }
    send_json_response(404, ['success' => false, 'error' => 'Payment route not found.']);
} catch (InvalidArgumentException $error) {
    send_json_response(400, ['success' => false, 'error' => $error->getMessage()]);
} catch (JsonException $error) {
    send_json_response(400, ['success' => false, 'error' => 'Invalid payment data.']);
} catch (Throwable $error) {
    error_log('[Acecore Payments] ' . $error->getMessage());
    send_json_response(503, ['success' => false, 'error' => 'Payment could not be completed or verified. Please retry or contact support@acecore.tech with your reference.']);
}
