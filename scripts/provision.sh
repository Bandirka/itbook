#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."

admin=()
if (( EUID != 0 )); then
  admin=(sudo)
fi

packages=()
for package in git curl; do
  if ! command -v "$package" >/dev/null; then
    packages+=("$package")
  fi
done
if ! command -v docker >/dev/null || ! systemctl cat docker.service >/dev/null 2>&1; then
  packages+=(docker.io)
fi
if ! docker compose version >/dev/null 2>&1; then
  packages+=(docker-compose-v2)
fi
if (( ${#packages[@]} )); then
  "${admin[@]}" apt-get update
  "${admin[@]}" apt-get install -y "${packages[@]}"
fi

"${admin[@]}" systemctl enable --now docker
operator=${SUDO_USER:-$(id -un)}
if [[ "$operator" != root ]] && ! id -nG "$operator" | tr ' ' '\n' | grep -Fx docker >/dev/null; then
  "${admin[@]}" usermod -aG docker "$operator"
fi

if [[ ! -e .env ]]; then
  cp .env.example .env
fi

compose=(docker compose)
if ! docker info >/dev/null 2>&1; then
  # The current session may not yet see the new docker group membership.
  compose=("${admin[@]}" docker compose)
fi
"${compose[@]}" up -d --build

# Resolve the published host port from Compose (3001 in the day-1 checkout).
address=$("${compose[@]}" port server 3000)
health_url="http://localhost:${address##*:}/api/health"
for (( attempt = 1; attempt <= 30; attempt++ )); do
  if response=$(curl -fs --max-time 2 "$health_url") &&
    [[ "$response" =~ \"status\"[[:space:]]*:[[:space:]]*\"ok\" ]]; then
    printf '%s\n' "$response"
    exit 0
  fi
  sleep 2
done

printf 'ITBook не прошёл проверку готовности: %s\n' "$health_url" >&2
"${compose[@]}" logs --tail 30 server db >&2
exit 1
