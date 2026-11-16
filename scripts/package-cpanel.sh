#!/usr/bin/env bash
# ==============================================================================
# Acecore cPanel Deployment Packager
# Builds the production static JavaScript/CSS bundle and packages it with
# the native PHP API and .htaccess into a single cpanel-deploy.zip ready for
# upload into cPanel's public_html directory.
# ==============================================================================

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"
FRONTEND_DIR="${ROOT_DIR}/frontend"
DIST_DIR="${FRONTEND_DIR}/dist"
OUTPUT_ZIP="${ACECORE_PACKAGE_PATH:-${ROOT_DIR}/cpanel-deploy.zip}"

echo "🚀 [1/3] Building frontend production bundle..."
cd "${FRONTEND_DIR}"
npm run build:cpanel

echo "📦 [2/3] Verifying required cPanel files in dist/..."
for file in index.html .htaccess api/config.php api/contact.php api/pricing.php api/pricing.json api/payments.php api/payment-service.php api/payment-catalog.json; do
  if [ ! -f "${DIST_DIR}/${file}" ]; then
    echo "❌ Error: Missing required file in dist: ${file}"
    exit 1
  fi
done
for file in api/config.php api/contact.php api/pricing.php api/payments.php api/payment-service.php; do
  php -l "${DIST_DIR}/${file}" >/dev/null
done
cp "${ROOT_DIR}/docs/cpanel-upload.txt" "${DIST_DIR}/UPLOAD-INSTRUCTIONS.txt"
echo "   ✓ Static frontend and PHP endpoints verified; no Node runtime files required"

echo "🗜️  [3/3] Packaging into cpanel-deploy.zip..."
cd "${DIST_DIR}"
rm -f "${OUTPUT_ZIP}"
zip -q -r "${OUTPUT_ZIP}" . -x "*.DS_Store"

echo "
==============================================================================
🎉 CPANEL DEPLOYMENT PACKAGE CREATED SUCCESSFULLY!
==============================================================================
Package: ${OUTPUT_ZIP}
Size:    $(du -sh "${OUTPUT_ZIP}" | cut -f1)

HOW TO DEPLOY TO CPANEL:
1. Log in to your cPanel dashboard.
2. Open 'File Manager' and navigate to 'public_html' (or your domain root).
3. Upload the package shown above.
4. Extract it directly into the website root (index.html and api/ side by side).
5. Read UPLOAD-INSTRUCTIONS.txt and configure api/config.php.
No Node.js app, npm install, terminal commands or Composer are needed on cPanel.

Optional: To configure SMTP email credentials on cPanel:
- Edit 'public_html/api/config.php' in cPanel File Manager and enter your
  SMTP_HOST, SMTP_USER, and SMTP_PASS.
- Set PAYSTACK_SECRET_KEY and PAYSTACK_SITE_URL in the same server config.
- Set the Paystack webhook URL to https://your-domain/api/payments/webhook.
- See docs/paystack.md for payment setup and testing.
==============================================================================
"
