#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
# Stage explicit repository sources, excluding credentials and local build artifacts.
idun_context=$(mktemp -d "${TMPDIR:-/tmp}/idun-image.XXXXXX")
trap 'rm -rf "$idun_context"' EXIT
idun_sources=(Dockerfile Dockerfile.dockerignore package.json bun.lock bunfig.toml tsconfig.json vite.config.js src static drizzle drizzle.config.ts scripts patches apps)
for idun_package in eudi-verifier altid relying-party; do
  idun_sources+=("packages/$idun_package/package.json" "packages/$idun_package/tsconfig.json" "packages/$idun_package/src")
  if [[ -f "packages/$idun_package/tsconfig.build.json" ]]; then
    idun_sources+=("packages/$idun_package/tsconfig.build.json")
  fi
done
COPYFILE_DISABLE=1 tar -c "${idun_sources[@]}" | tar -x -C "$idun_context"
docker build -f "$idun_context/Dockerfile" -t "${1:-idun:0.1}" "$idun_context"
