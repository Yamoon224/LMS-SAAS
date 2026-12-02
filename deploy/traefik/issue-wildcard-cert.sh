#!/usr/bin/env bash
# Émet / renouvelle le certificat joker *.<base> (DNS-01 Infomaniak, via lego) et le déclare à Traefik
# par un fichier dynamique (provider "file", rechargé à chaud, sans toucher à la config statique de Traefik).
#
# Usage (sur le serveur, en root) :
#   TOKEN_FILE=/root/lms-secrets/infomaniak.token ACME_EMAIL=ops@exemple.com ./issue-wildcard-cert.sh
# Cron (renouvellement, lego ne renouvelle que si < 30 jours) :
#   17 3 * * * TOKEN_FILE=... ACME_EMAIL=... /opt/saas-lms/deploy/traefik/issue-wildcard-cert.sh >> /var/log/lms-cert.log 2>&1
set -euo pipefail

BASE_DOMAIN="${BASE_DOMAIN:-lms.voxo.chat}"
TOKEN_FILE="${TOKEN_FILE:-/root/lms-secrets/infomaniak.token}"
ACME_EMAIL="${ACME_EMAIL:?ACME_EMAIL requis}"
LEGO_DIR="${LEGO_DIR:-/root/lms-secrets/lego}"
TRAEFIK_DYN="${TRAEFIK_DYN:-/etc/dokploy/traefik/dynamic}"
CERT_DIR="$TRAEFIK_DYN/certificates/lms"

[ -s "$TOKEN_FILE" ] || { echo "Token Infomaniak introuvable : $TOKEN_FILE" >&2; exit 1; }
mkdir -p "$LEGO_DIR" "$CERT_DIR"

run_lego() {
  docker run --rm -v "$LEGO_DIR:/.lego" \
    -e INFOMANIAK_ACCESS_TOKEN="$(tr -d '\r\n' < "$TOKEN_FILE")" \
    goacme/lego:latest --accept-tos --email "$ACME_EMAIL" --dns infomaniak \
    --domains "*.$BASE_DOMAIN" --domains "$BASE_DOMAIN" "$@"
}

if [ -f "$LEGO_DIR/certificates/_.$BASE_DOMAIN.crt" ]; then
  run_lego renew --days 30
else
  run_lego run
fi

cp "$LEGO_DIR/certificates/_.$BASE_DOMAIN.crt" "$CERT_DIR/fullchain.pem"
cp "$LEGO_DIR/certificates/_.$BASE_DOMAIN.key" "$CERT_DIR/privkey.pem"
chmod 600 "$CERT_DIR/privkey.pem"

# Chemins vus depuis le conteneur Traefik (même arborescence /etc/dokploy/traefik montée).
cat > "$TRAEFIK_DYN/lms-wildcard-tls.yml" <<EOF
tls:
  certificates:
    - certFile: $CERT_DIR/fullchain.pem
      keyFile: $CERT_DIR/privkey.pem
EOF
echo "Certificat joker *.$BASE_DOMAIN installé."
