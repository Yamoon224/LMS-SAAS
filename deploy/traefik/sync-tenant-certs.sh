#!/usr/bin/env bash
# Certificats Let's Encrypt par entreprise, sans DNS-01 ni token (le joker DNS *.<base> suffit, HTTP-01 par hôte).
# Lit les slugs des entreprises dans PostgreSQL et génère une config dynamique Traefik (provider "file", rechargée à chaud) :
# pour chaque slug, un routeur {slug}.<base> (vitrine) et {slug}-backoffice.<base> avec certResolver "letsencrypt".
# Priorité supérieure aux routeurs des labels Docker : même service, mais le routeur ci-dessous déclenche l'émission.
#
# Cron (toutes les minutes) :
#   * * * * * /opt/saas-lms/deploy/traefik/sync-tenant-certs.sh >> /var/log/lms-tenant-certs.log 2>&1
#
# Limite Let's Encrypt : 50 certificats / semaine / domaine enregistré (voxo.chat), 2 par entreprise.
set -euo pipefail

BASE_DOMAIN="${BASE_DOMAIN:-lms.voxo.chat}"
PG_CONTAINER="${PG_CONTAINER:-saas-lms-prod-postgres-1}"
PG_USER="${PG_USER:-saas_lms}"
PG_DB="${PG_DB:-saas_lms}"
TRAEFIK_DYN="${TRAEFIK_DYN:-/etc/dokploy/traefik/dynamic}"
EXTRA_SLUGS="${EXTRA_SLUGS:-}" # slugs supplémentaires, séparés par des espaces
OUT="$TRAEFIK_DYN/lms-tenants.yml"

slugs="$(docker exec "$PG_CONTAINER" psql -U "$PG_USER" -d "$PG_DB" -Atc \
  "select slug from tenants order by slug" 2>/dev/null || true)"

# Un slug est un libellé DNS : on rejette tout le reste (jamais d'interpolation brute dans la config).
valid=""
for s in $slugs $EXTRA_SLUGS; do
  if [[ "$s" =~ ^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$ ]] && [[ "$s" != "api" && "$s" != "admin" && "$s" != *-backoffice ]]; then
    valid+="$s"$'\n'
  fi
done
valid="$(printf '%s' "$valid" | sort -u | sed '/^$/d')"

tmp="$(mktemp)"
trap 'rm -f "$tmp"' EXIT
{
  echo "# Généré par sync-tenant-certs.sh - ne pas éditer."
  if [ -z "$valid" ]; then
    echo "http: {}"
  else
    echo "http:"
    echo "  routers:"
    while read -r s; do
      [ -n "$s" ] || continue
      cat <<EOF
    lms-cert-$s:
      rule: Host(\`$s.$BASE_DOMAIN\`)
      entryPoints: [websecure]
      service: lms-learning@docker
      priority: 200
      tls:
        certResolver: letsencrypt
    lms-cert-$s-backoffice:
      rule: Host(\`$s-backoffice.$BASE_DOMAIN\`)
      entryPoints: [websecure]
      service: lms-business@docker
      priority: 200
      tls:
        certResolver: letsencrypt
EOF
    done <<<"$valid"
  fi
} > "$tmp"

if ! cmp -s "$tmp" "$OUT" 2>/dev/null; then
  install -m 644 "$tmp" "$OUT"
  echo "$(date -Is) config tenants mise à jour : $(printf '%s' "$valid" | wc -l) entreprise(s)"
fi
