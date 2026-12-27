#!/usr/bin/env bash
# Kiadás a házi szerverre: a megadott commit (alap: HEAD) játékfájljai mennek ki, a kép ott épül.
# Használat:  DEPLOY_SSH=felhasznalo@gep DEPLOY_PORT=22 deploy/homeserver/deploy.sh [commit]
set -euo pipefail

: "${DEPLOY_SSH:?add meg: DEPLOY_SSH=felhasznalo@gep}"
port="${DEPLOY_PORT:-22}"
dir="${DEPLOY_DIR:-homeserver/dreadforge}"
ref="${1:-HEAD}"
cd "$(git rev-parse --show-toplevel)"
rev="$(git rev-parse --short "$ref")"

git archive "$ref" index.html src content styles journal |
  ssh -p "$port" "$DEPLOY_SSH" "set -e; mkdir -p $dir; rm -rf $dir/site; mkdir $dir/site; tar -x -C $dir/site"
tar -c -C deploy/homeserver Dockerfile site.conf docker-compose.yml |
  ssh -p "$port" "$DEPLOY_SSH" "tar -x -C $dir"
ssh -p "$port" "$DEPLOY_SSH" "set -e; cd $dir; docker compose -p dreadforge up -d --build; echo '$rev '\$(date -Is) >> .deploy-history"
echo "Kint van: $rev"
