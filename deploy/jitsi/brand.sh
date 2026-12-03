#!/bin/sh
# Habillage LMS SAAS : remplace les images Jitsi et les mentions « Jitsi » des textes traduits.
# Monté en /etc/cont-init.d/99-lms-brand (exécuté à chaque démarrage de jitsi-web, après la génération des configs).
set -e
WEB=/usr/share/jitsi-meet
BRAND=/lms-brand
cp "$BRAND/icon.svg" "$WEB/images/favicon.svg"
cp "$BRAND/icon.svg" "$WEB/images/watermark.svg"
for f in apple-touch-icon.png jitsilogo.png logo-deep-linking.png logo-deep-linking-mobile.png; do
  cp "$BRAND/apple-icon.png" "$WEB/images/$f"
done
# Majuscule seulement : les clés (jitsiHome…) et la valeur technique `jitsi` du jeton restent intactes.
sed -i 's/Jitsi Meet/LMS SAAS/g; s/Jitsi/LMS SAAS/g' "$WEB"/lang/*.json
