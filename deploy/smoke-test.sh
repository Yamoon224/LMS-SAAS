#!/usr/bin/env bash
# Vérification post-déploiement (lecture seule) : API, route publique d'une entreprise, trois fronts.
# Usage : APP_BASE_DOMAIN=lms.voxo.chat deploy/smoke-test.sh
# Variables : SMOKE_TENANT_SLUG (défaut demo), SMOKE_RETRIES (défaut 15), SMOKE_DELAY (défaut 10 s).
# Code de sortie : 0 si tout répond, 1 sinon (la liste des échecs est affichée).
set -u

DOMAIN="${APP_BASE_DOMAIN:?APP_BASE_DOMAIN requis}"
SLUG="${SMOKE_TENANT_SLUG:-demo}"
RETRIES="${SMOKE_RETRIES:-15}"
DELAY="${SMOKE_DELAY:-10}"

failures=()

# check <libellé> <regex des codes HTTP acceptés> <url> [en-têtes curl...]
check() {
  local label="$1" accepted="$2" url="$3"
  shift 3
  local code="000" i
  for i in $(seq 1 "$RETRIES"); do
    code="$(curl -sS -o /dev/null -w '%{http_code}' --max-time 15 "$@" "$url" 2>/dev/null || echo 000)"
    if [[ "$code" =~ ^(${accepted})$ ]]; then
      echo "OK    ${label} (${code})"
      return 0
    fi
    sleep "$DELAY"
  done
  echo "ECHEC ${label} : HTTP ${code} sur ${url}" >&2
  failures+=("$label")
  return 1
}

# check_body <libellé> <texte attendu> <url> : la réponse doit contenir le texte.
check_body() {
  local label="$1" needle="$2" url="$3" body="" i
  for i in $(seq 1 "$RETRIES"); do
    body="$(curl -sS --max-time 15 "$url" 2>/dev/null || true)"
    if [[ "$body" == *"$needle"* ]]; then
      echo "OK    ${label}"
      return 0
    fi
    sleep "$DELAY"
  done
  echo "ECHEC ${label} : « ${needle} » absent de ${url}" >&2
  failures+=("$label")
  return 1
}

check "API /v1/health" "200" "https://api.${DOMAIN}/v1/health"
# Chaîne complète front apprenant -> API -> base : le sitemap de l'entreprise liste ses formations publiées.
# Si l'API ou la base est en panne, le sitemap se réduit à l'accueil et ce contrôle échoue.
check_body "Sitemap apprenant (${SLUG}), formations listées" "/courses/" "https://${SLUG}.${DOMAIN}/sitemap.xml"
check "Front admin (${DOMAIN})" "200|301|302|307|308" "https://${DOMAIN}/"
check "Front apprenant (${SLUG}.${DOMAIN})" "200|301|302|307|308" "https://${SLUG}.${DOMAIN}/"
check "Front entreprise (${SLUG}-backoffice.${DOMAIN})" "200|301|302|307|308" "https://${SLUG}-backoffice.${DOMAIN}/"

if [ "${#failures[@]}" -gt 0 ]; then
  echo "Smoke test en échec : ${failures[*]}" >&2
  exit 1
fi
echo "Smoke test réussi."
