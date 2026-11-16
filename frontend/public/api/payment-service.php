<?php
// Payment amounts come from a deploy-time catalog, never browser totals or the writable pricing API.
function payment_order($input, $catalog) {
    if (!is_array($input)) throw new InvalidArgumentException('Invalid payment request.');
    $package = null;
    foreach ($catalog['packages'] as $item) {
        if ($item['id'] === ($input['packageId'] ?? null)) $package = $item;
    }
    if (!$package) throw new InvalidArgumentException('Select a valid Powercell configuration.');
    $plan = $input['paymentPlan'] ?? '';
    $method = $input['paymentMethod'] ?? '';
    if (!in_array($plan, ['full', 'deposit'], true) || !in_array($method, ['card', 'bank-transfer'], true)) {
        throw new InvalidArgumentException('Select a valid payment plan and method.');
    }
    foreach (['email', 'customerName', 'address', 'facilityType', 'state', 'orderNote'] as $key) {
        if (isset($input[$key]) && !is_string($input[$key])) throw new InvalidArgumentException('Invalid customer details.');
    }
    $email = trim($input['email'] ?? '');
    $name = trim($input['customerName'] ?? '');
    $address = trim($input['address'] ?? '');
    if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 254 || !$name || strlen($name) > 200 || !$address || strlen($address) > 1000 || strlen($input['orderNote'] ?? '') > 2000) {
        throw new InvalidArgumentException('Enter a valid email, name and delivery address.');
    }
    $materials = $package['config'] === 'solar'
        ? ($catalog['materials'][$input['facilityType'] ?? ''] ?? $catalog['defaultMaterials'])
        : $catalog['defaultMaterials'];
    $logistics = $catalog['logistics'][$input['state'] ?? ''] ?? $catalog['defaultLogistics'];
    $total = $package['amount'] + $materials + $logistics;
    // Match the checkout's whole-naira rounding for the 70% deposit.
    $due = $plan === 'deposit' ? (int)round($total * 0.7) : $total;
    if (($input['expectedTotal'] ?? null) !== $total) {
        throw new InvalidArgumentException('Pricing has changed. Refresh your quote before paying.');
    }
    return [
        'orderId' => 'AC-' . bin2hex(random_bytes(16)),
        'createdAt' => gmdate('c'), 'status' => 'pending', 'email' => $email,
        'orderNote' => trim($input['orderNote'] ?? ''),
        'product' => [
            'id' => $package['model'], 'packageId' => $package['id'], 'name' => $package['name'],
            'quantity' => 1, 'quantityValue' => '1 unit', 'configuration' => $package['config'], 'amount' => $total
        ],
        'delivery' => ['address' => $address, 'customerName' => $name, 'state' => $input['state'] ?? '', 'shippingMethod' => 'Standard delivery'],
        'payment' => ['reference' => 'acecore-' . bin2hex(random_bytes(24)), 'status' => 'pending',
            'currency' => 'NGN', 'amount' => $due * 100, 'total' => $total * 100,
            'remainingBalance' => ($total - $due) * 100, 'plan' => $plan, 'method' => $method]
    ];
}

function payment_validate_transaction($order, $transaction) {
    $expectedMode = strpos(PAYSTACK_SECRET_KEY, 'sk_live_') === 0 ? 'live' : 'test';
    if (($transaction['status'] ?? '') !== 'success' ||
        ($transaction['reference'] ?? '') !== $order['payment']['reference'] ||
        ($transaction['currency'] ?? '') !== 'NGN' ||
        ($transaction['amount'] ?? null) !== $order['payment']['amount'] ||
        ($transaction['domain'] ?? '') !== $expectedMode ||
        strtolower($transaction['customer']['email'] ?? '') !== strtolower($order['email'])) {
        throw new RuntimeException('Payment is pending, unsuccessful, or does not match this order.');
    }
    $order['status'] = 'received';
    $order['payment']['status'] = 'success';
    $order['payment']['mode'] = $transaction['domain'];
    $order['payment']['paidAt'] = $transaction['paid_at'] ?? null;
    $order['payment']['transactionId'] = (string)($transaction['id'] ?? '');
    return $order;
}

function payment_request($path, $payload = null) {
    if (!preg_match('/^sk_(test|live)_/', PAYSTACK_SECRET_KEY) || !function_exists('curl_init')) {
        throw new RuntimeException('Payment service is not configured. Please contact support@acecore.tech.');
    }
    $curl = curl_init('https://api.paystack.co' . $path);
    curl_setopt_array($curl, [CURLOPT_RETURNTRANSFER => true, CURLOPT_CONNECTTIMEOUT => 10,
        CURLOPT_TIMEOUT => 30, CURLOPT_HTTPHEADER => ['Authorization: Bearer ' . PAYSTACK_SECRET_KEY, 'Content-Type: application/json']]);
    if ($payload !== null) {
        curl_setopt($curl, CURLOPT_POST, true);
        curl_setopt($curl, CURLOPT_POSTFIELDS, json_encode($payload));
    }
    $raw = curl_exec($curl);
    $code = curl_getinfo($curl, CURLINFO_HTTP_CODE);
    curl_close($curl);
    $response = $raw === false ? null : json_decode($raw, true);
    if ($code < 200 || $code >= 300 || empty($response['status']) || !is_array($response['data'] ?? null)) {
        throw new RuntimeException('Unable to contact Paystack. Please retry or contact support with your payment reference.');
    }
    return $response['data'];
}

function payment_file($reference) {
    if (!is_string($reference) || !preg_match('/^acecore-[a-f0-9]{48}$/D', $reference)) throw new InvalidArgumentException('Invalid payment reference.');
    $directory = PAYSTACK_ORDER_DIR;
    // Storage must be outside the web root, even when configured manually.
    if (!is_dir($directory) && !mkdir($directory, 0700, true) && !is_dir($directory)) throw new RuntimeException('Order storage is unavailable.');
    $root = realpath($_SERVER['DOCUMENT_ROOT'] ?? dirname(__DIR__));
    $real = realpath($directory);
    if (!$real || ($root && ($real === $root || strpos($real, $root . DIRECTORY_SEPARATOR) === 0))) {
        throw new RuntimeException('Order storage must be outside the public website directory.');
    }
    return $real . DIRECTORY_SEPARATOR . $reference . '.json';
}

function payment_save($order) {
    $file = payment_file($order['payment']['reference']);
    $temporary = tempnam(dirname($file), '.order-');
    if ($temporary === false) throw new RuntimeException('Unable to save order.');
    chmod($temporary, 0600);
    if (file_put_contents($temporary, json_encode($order, JSON_THROW_ON_ERROR)) === false || !rename($temporary, $file)) {
        @unlink($temporary);
        throw new RuntimeException('Unable to save order.');
    }
}

function payment_verify($reference) {
    $file = payment_file($reference);
    if (!is_file($file)) throw new InvalidArgumentException('Payment reference was not found.');
    $order = json_decode(file_get_contents($file), true, 512, JSON_THROW_ON_ERROR);
    // Always ask Paystack; neither callback parameters nor browser state prove payment.
    $transaction = payment_request('/transaction/verify/' . rawurlencode($reference));
    $order = payment_validate_transaction($order, $transaction);
    payment_save($order);
    return $order;
}

function payment_webhook_signature($raw, $modern, $legacy, $now = null) {
    $now = $now ?? time();
    if ($modern !== null) {
        if (!PAYSTACK_WEBHOOK_SECRET) return false;
        $timestamp = null;
        $signatures = [];
        foreach (explode(',', $modern) as $part) {
            $entry = explode('=', trim($part), 2);
            if (count($entry) !== 2) continue;
            if ($entry[0] === 't') {
                if ($timestamp !== null || !ctype_digit($entry[1])) return false;
                $timestamp = $entry[1];
            }
            if ($entry[0] === 'v1') {
                $value = explode(':', $entry[1], 2);
                if (count($value) === 2) $signatures[] = $value[1];
            }
        }
        if ($timestamp === null || abs($now - (int)$timestamp) > 300) return false;
        $expected = hash_hmac('sha512', $timestamp . '.' . $raw, PAYSTACK_WEBHOOK_SECRET);
        foreach ($signatures as $signature) if (hash_equals($expected, $signature)) return true;
        return false;
    }
    if (PAYSTACK_WEBHOOK_SECRET || !PAYSTACK_SECRET_KEY || !is_string($legacy)) return false;
    return hash_equals(hash_hmac('sha512', $raw, PAYSTACK_SECRET_KEY), $legacy);
}
