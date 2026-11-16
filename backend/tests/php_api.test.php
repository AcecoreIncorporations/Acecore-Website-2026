<?php
/**
 * Test script for Acecore PHP API endpoints
 */

function run_test($name, $callable) {
    try {
        $callable();
        echo "  ✅ PASS: {$name}\n";
        return true;
    } catch (Exception $e) {
        echo "  ❌ FAIL: {$name} - " . $e->getMessage() . "\n";
        return false;
    }
}

function assert_true($cond, $msg) {
    if (!$cond) throw new Exception($msg);
}

echo "\n🧪 Testing Acecore PHP Endpoints (cPanel Compatible)...\n\n";
$passed = 0;
$total = 0;

// Test 1: Pricing data exists and has correct structure
$total++;
if (run_test("Pricing JSON file exists and is valid", function() {
    $file = __DIR__ . '/../../frontend/public/api/pricing.json';
    assert_true(file_exists($file), "pricing.json missing");
    $data = json_decode(file_get_contents($file), true);
    assert_true(isset($data['plans']) && count($data['plans']) === 3, "Expected 3 plans");
    assert_true(isset($data['modes']) && count($data['modes']) === 2, "Expected 2 modes");
})) $passed++;

// Exercise the real PHP endpoint with an empty JSON request (no email is sent).
$total++;
if (run_test("Contact endpoint rejects an empty request", function() {
    $script = realpath(__DIR__ . '/../../frontend/public/api/contact.php');
    $code = '$_SERVER["REQUEST_METHOD"] = "POST"; require ' . var_export($script, true) . ';';
    $output = shell_exec(escapeshellarg(PHP_BINARY) . ' -r ' . escapeshellarg($code));
    $response = json_decode($output, true);
    assert_true(($response['success'] ?? null) === false, "Empty request should fail");
    assert_true(($response['error'] ?? '') === 'Invalid JSON payload.', "Expected JSON validation error");
})) $passed++;

// Test 3: .htaccess exists in frontend/public and frontend/dist
$total++;
if (run_test(".htaccess configuration exists in public and dist", function() {
    $publicHtaccess = __DIR__ . '/../../frontend/public/.htaccess';
    $distHtaccess = __DIR__ . '/../../frontend/dist/.htaccess';
    assert_true(file_exists($publicHtaccess), "public/.htaccess missing");
    assert_true(file_exists($distHtaccess), "dist/.htaccess missing");
    $content = file_get_contents($distHtaccess);
    assert_true(strpos($content, 'RewriteRule ^api/contact') !== false, "Missing contact rewrite rule");
    assert_true(strpos($content, 'checkout|order-confirmation)/?$ index.html [L]') !== false, "Missing SPA index.html rewrite rule");
})) $passed++;

// Test 4: Verify dist build has all assets
$total++;
if (run_test("frontend/dist contains complete production bundle", function() {
    $dist = __DIR__ . '/../../frontend/dist';
    assert_true(file_exists("{$dist}/index.html"), "index.html missing");
    assert_true(file_exists("{$dist}/api/contact.php"), "api/contact.php missing");
    assert_true(file_exists("{$dist}/api/pricing.php"), "api/pricing.php missing");
    assert_true(file_exists("{$dist}/api/pricing.json"), "api/pricing.json missing");
    assert_true(file_exists("{$dist}/api/config.php"), "api/config.php missing");
    assert_true(file_exists("{$dist}/api/payments.php"), "api/payments.php missing");
    assert_true(file_exists("{$dist}/api/payment-service.php"), "Payment service missing");
    assert_true(file_exists("{$dist}/api/payment-catalog.json"), "Payment catalog missing");
    assert_true(!is_dir("{$dist}/node_modules") && !is_dir("{$dist}/backend"), "Node runtime must not ship");
    assert_true(is_dir("{$dist}/assets"), "assets directory missing");
})) $passed++;

echo "\n========================================\n";
echo "Results: {$passed}/{$total} tests passed\n";
echo "========================================\n\n";

if ($passed !== $total) {
    exit(1);
}
