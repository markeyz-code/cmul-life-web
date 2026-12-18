#!/bin/sh
# Write the browser runtime API endpoint and contact email from Railway service variables.
# The JS file is never precached by the PWA (see vite.config.ts globIgnores).
set -eu
API_URL="${VITE_API_URL:-}"
CONTACT_EMAIL="${VITE_CONTACT_EMAIL:-}"
ESCAPED_API=$(printf '%s' "$API_URL" | sed 's/\\/\\\\/g; s/"/\\"/g')
ESCAPED_CONTACT=$(printf '%s' "$CONTACT_EMAIL" | sed 's/\\/\\\\/g; s/"/\\"/g')
cat > /usr/share/nginx/html/runtime-config.js <<EOF
window.__CMUL_CONFIG__ = { apiUrl: "${ESCAPED_API}", contactEmail: "${ESCAPED_CONTACT}" };
EOF
chmod 644 /usr/share/nginx/html/runtime-config.js
