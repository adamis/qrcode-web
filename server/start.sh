#!/bin/sh
set -eu

node /app/server/index.js &
API_PID=$!

term() {
  kill "$API_PID" 2>/dev/null || true
  nginx -s quit 2>/dev/null || true
}

trap term INT TERM

nginx -g 'daemon off;' &
NGINX_PID=$!

wait "$NGINX_PID"
