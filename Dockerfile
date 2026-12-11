# Build from the self-contained Idun repository.
FROM oven/bun:1.4.3 AS build
WORKDIR /workspace/idun
COPY package.json bun.lock bunfig.toml ./
COPY patches ./patches
COPY packages ./packages
COPY apps ./apps
# Install after source/config copy because prepare invokes svelte-kit sync.
COPY src ./src
COPY static ./static
COPY tsconfig.json vite.config.js ./
RUN bun install --frozen-lockfile && bun run build

FROM node:24.22.0-bookworm-slim AS atproto-node

FROM oven/bun:1.4.3 AS runtime
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /workspace/idun
COPY --from=atproto-node /usr/local/bin/node /usr/local/bin/node
COPY --from=build /workspace/idun/node_modules ./node_modules
COPY --from=build /workspace/idun/packages ./packages
COPY --from=build /workspace/idun/build ./build
COPY package.json bun.lock bunfig.toml ./
COPY drizzle ./drizzle
COPY drizzle.config.ts ./
COPY src/lib/server/db ./src/lib/server/db
COPY src/lib/server/atproto ./src/lib/server/atproto
COPY src/lib/server/admin ./src/lib/server/admin
COPY src/lib/server/auth-core.ts src/lib/server/config.ts src/lib/server/identity.ts ./src/lib/server/
COPY scripts ./scripts
ENV NODE_ENV=production HOST=0.0.0.0 PORT=3000
USER bun
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=10s --start-period=20s CMD bun -e "const r = await fetch('http://127.0.0.1:3000/api/health'); process.exit(r.ok ? 0 : 1)"
CMD ["bun", "./build"]
