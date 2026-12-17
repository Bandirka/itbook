#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."

docker compose --profile frontend config --quiet
docker compose --profile frontend exec -T client npm run lint
docker compose --profile frontend exec -T client npm run build
docker compose --profile frontend exec -T client node --input-type=module -e '
  const base = "http://127.0.0.1:5173";
  const page = await fetch(base);
  if (!page.ok || !(await page.text()).includes("id=\"root\"")) {
    throw new Error("Vite did not return the application page");
  }
  const health = await fetch(base + "/api/health");
  if (!health.ok || (await health.json()).status !== "ok") {
    throw new Error("API health check through Vite failed");
  }
  console.log("Frontend and API proxy: OK");
'
