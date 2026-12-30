#!/bin/bash
# Deploy do qrcode-web a partir do Nexus (amazon-server).
# Uso: ./deploy.sh [1.3|latest]

set -euo pipefail

cd "$(dirname "$0")"

if [ ! -f .env ]; then
  echo "Arquivo .env nao encontrado." >&2
  exit 1
fi

NEXUS_REGISTRY="${NEXUS_REGISTRY:-}"
if [ -z "$NEXUS_REGISTRY" ] && grep -q '^NEXUS_REGISTRY=' .env 2>/dev/null; then
  NEXUS_REGISTRY="$(grep '^NEXUS_REGISTRY=' .env | cut -d= -f2-)"
fi
NEXUS_REGISTRY="${NEXUS_REGISTRY:-localhost:8082/docker-hosted}"

VERSION="${1:-latest}"
IMAGE="${NEXUS_REGISTRY}/qrcode-web:${VERSION}"

update_env_var() {
  local key="$1"
  local value="$2"
  if grep -q "^${key}=" .env; then
    sed -i "s|^${key}=.*|${key}=${value}|" .env
  else
    echo "${key}=${value}" >> .env
  fi
}

if docker compose version >/dev/null 2>&1; then
  DC="docker compose"
elif command -v docker-compose >/dev/null 2>&1; then
  DC="docker-compose"
else
  echo "docker compose nao encontrado" >&2
  exit 1
fi

echo "=== Deploy qrcode-web ==="
echo "Versao     : ${VERSION}"
echo "Imagem     : ${IMAGE}"

update_env_var QRCODE_WEB_IMAGE "$IMAGE"

$DC -f docker-compose.yml pull qrcode-web
$DC -f docker-compose.yml up -d --no-deps --force-recreate qrcode-web
$DC -f docker-compose.yml ps

echo "Deploy concluido: qrcode-web (${VERSION})"
