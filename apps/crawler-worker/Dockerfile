FROM mcr.microsoft.com/playwright:v1.51.1-noble
WORKDIR /app
COPY package.json package-lock.json ./
COPY apps/crawler-worker/package.json ./apps/crawler-worker/package.json
COPY packages/shared/package.json ./packages/shared/package.json
COPY apps/web/package.json ./apps/web/package.json
RUN npm ci --omit=dev --no-audit --no-fund
COPY apps/crawler-worker ./apps/crawler-worker
COPY packages/shared ./packages/shared
ENV NODE_ENV=production
CMD ["npm","run","worker"]
