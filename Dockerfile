# syntax=docker/dockerfile:1

# Stage 1: Build Vite frontend bundle with cached npm layer
FROM node:22-alpine AS builder
WORKDIR /app

COPY package.json ./
RUN --mount=type=cache,target=/root/.npm \
    npm install --no-audit --no-fund

COPY index.html tsconfig.json vite.config.ts ./
COPY src ./src
RUN npm run build

# Stage 2: Install minimal production server dependencies (no compilers needed; better-sqlite3 ships prebuilds)
FROM node:22-alpine AS prod-deps
WORKDIR /app

COPY package.json ./
RUN --mount=type=cache,target=/root/.npm \
    npm install --omit=dev --no-audit --no-fund \
    && ARCH=$(uname -m) \
    && case "$ARCH" in \
         x86_64) MUSL_BIN="linuxmusl-x64.node" ;; \
         aarch64) MUSL_BIN="linuxmusl-arm64.node" ;; \
         *) MUSL_BIN="" ;; \
       esac \
    && rm -rf node_modules/better-sqlite3/deps node_modules/better-sqlite3/src \
    && if [ -n "$MUSL_BIN" ] && [ -f "node_modules/better-sqlite3/prebuilds/$MUSL_BIN" ]; then \
         find node_modules/better-sqlite3/prebuilds -type f ! -name "$MUSL_BIN" -delete; \
       fi \
    && find node_modules \( \
         -name '*.d.ts' -o -name '*.d.ts.map' \
         -o -name '*.js.map' -o -name '*.mjs.map' -o -name '*.cjs.map' \
         -o -name 'README.md' -o -name 'CHANGELOG.md' \
       \) -delete

# Stage 3: Minimal production runtime image
FROM node:22-alpine AS runner
WORKDIR /app

LABEL org.opencontainers.image.title="WorkBridge" \
      org.opencontainers.image.description="WorkBridge — Voice-First Labour Marketplace for India (Speak. Connect. Work.)" \
      org.opencontainers.image.licenses="Apache-2.0"

ENV NODE_ENV=production \
    PORT=3000 \
    DATABASE_PATH=/app/data/workbridge.db

COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY package.json server.ts .env.example ./
COPY server ./server

RUN mkdir -p /app/data

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/api/health || exit 1

CMD ["node", "--experimental-strip-types", "server.ts"]
