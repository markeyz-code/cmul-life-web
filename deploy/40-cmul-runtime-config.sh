#!/bin/sh
# Write the browser runtime API endpoint from the Railway service variable.
# The JS file is never precached by the PWA (see vite.config.ts globIgnores).
set -eu
API_URL="${VITE_API_URL:-}"
ESCAPED=$(printf '%s' "$API_URL" | sed 's/\\/\\\\/g; s/"/\\"/g')
cat > /usr/share/nginx/html/runtime-config.js <<EOF
window.__CMUL_CONFIG__ = { apiUrl: "${ESCAPED}" };
EOF
