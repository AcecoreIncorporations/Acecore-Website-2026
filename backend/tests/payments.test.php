<?php
require_once __DIR__ . '/../../frontend/public/api/payment-service.php';
define('PAYSTACK_SECRET_KEY', 'sk_test_mock');
define('PAYSTACK_WEBHOOK_SECRET', 'whsec_mock');
function check($condition, $message) { if (!$condition) throw new Exception($message); }
function rejected($callback) {
    try { $callback(); } catch (Throwable $error) { return; }
    throw new Exception('Expected rejection.');
}
$raw = '{"event":"ping"}';
$header = 't=1000,v1=whk_mock:' . hash_hmac('sha512', '1000.' . $raw, 'whsec_mock');
check(payment_webhook_signature($raw, $header, null, 1000), 'Valid signature');
check(!payment_webhook_signature($raw . ' ', $header, null, 1000), 'Tampered signature');
check(!payment_webhook_signature($raw, $header, null, 1400), 'Expired signature');
check(!payment_webhook_signature($raw, null, null, 1000), 'Missing signature');
$catalog = json_decode(file_get_contents(__DIR__ . '/../../frontend/public/api/payment-catalog.json'), true);
$input = ['packageId' => 'prime-solar', 'expectedTotal' => 3280000, 'paymentPlan' => 'full', 'paymentMethod' => 'card', 'email' => 'buyer@example.com', 'customerName' => 'Test Buyer', 'address' => 'Test address', 'facilityType' => 'bungalow', 'state' => 'rivers'];
$order = payment_order($input, $catalog);
check($order['payment']['amount'] === 328000000, 'Full payment amount');
$deposit = payment_order(array_merge($input, ['paymentPlan' => 'deposit']), $catalog);
check($deposit['payment']['amount'] === 229600000, 'Deposit amount');
check($deposit['payment']['remainingBalance'] === 98400000, 'Remaining balance');
foreach ([['expectedTotal' => 1], ['packageId' => '../bad'], ['email' => 'bad'], ['paymentPlan' => 'free'], ['state' => []]] as $patch) rejected(function() use ($input, $patch, $catalog) { payment_order(array_merge($input, $patch), $catalog); });
$transaction = ['status' => 'success', 'reference' => $order['payment']['reference'], 'currency' => 'NGN', 'amount' => $order['payment']['amount'], 'domain' => 'test', 'customer' => ['email' => $order['email']], 'id' => 123];
check(payment_validate_transaction($order, $transaction)['payment']['status'] === 'success', 'Successful verification');
foreach ([['status' => 'pending'], ['status' => 'failed'], ['amount' => 1], ['currency' => 'USD'], ['reference' => 'wrong'], ['domain' => 'live'], ['customer' => ['email' => 'wrong@example.com']]] as $patch) rejected(function() use ($order, $transaction, $patch) { payment_validate_transaction($order, array_merge($transaction, $patch)); });
$directory = sys_get_temp_dir() . '/acecore-php-test-' . bin2hex(random_bytes(8));
define('PAYSTACK_ORDER_DIR', $directory);
$_SERVER['DOCUMENT_ROOT'] = realpath(__DIR__ . '/../../frontend/public');
payment_save($order);
$file = payment_file($order['payment']['reference']);
check(json_decode(file_get_contents($file), true)['orderId'] === $order['orderId'], 'Persistent order');
check((fileperms($file) & 0777) === 0600, 'Private permissions');
rejected(function() { payment_file('../bad'); });
unlink($file);
rmdir($directory);
echo "PHP payment checks passed: totals, deposits, tampering, verification and private storage.\n";
