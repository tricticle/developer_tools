# Production Dockerfile for DEV Toolz Pro (Node.js 22 + Express 5)
# Ready for Render and any container host that injects PORT at runtime.
FROM node:22-alpine

ENV NODE_ENV=production
ENV PORT=3000

WORKDIR /app

# Install production dependencies only (handles repos with or without package-lock.json)
COPY package*.json ./
RUN if [ -f package-lock.json ]; then \
      npm ci --omit=dev --no-audit --no-fund; \
    else \
      npm install --omit=dev --no-audit --no-fund; \
    fi

# Copy application source (.dockerignore excludes .hallmark-dev, .git, .env, downloads, node_modules)
COPY server.js ./
COPY api ./api
COPY assets ./assets
COPY views ./views
COPY sw.js manifest.json robots.txt sitemap.xml ads.txt llms.txt ./

# Verify server & API syntax during image build
RUN npm run build

# Ensure writable temp downloads directory owned by non-root node user
RUN mkdir -p /app/downloads && chown -R node:node /app

USER node

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 3000) + '/').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "server.js"]
