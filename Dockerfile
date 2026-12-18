# CMUL Life web production image
FROM node:22-alpine AS build
RUN npm install -g pnpm@10.9.0
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json ./
COPY apps/web/package.json apps/web/package.json
COPY packages/shared/package.json packages/shared/package.json
RUN pnpm install --frozen-lockfile --filter @cmul/web...
COPY packages/shared packages/shared
COPY apps/web apps/web
RUN pnpm --filter @cmul/shared build && pnpm --filter @cmul/web build

FROM nginx:1.27-alpine
COPY --from=build /app/apps/web/dist /usr/share/nginx/html
COPY deploy/nginx.conf.template /etc/nginx/templates/default.conf.template
COPY deploy/40-cmul-runtime-config.sh /docker-entrypoint.d/40-cmul-runtime-config.sh
RUN chmod +x /docker-entrypoint.d/40-cmul-runtime-config.sh
ENV PORT=8080
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --retries=3 CMD wget -qO- "http://127.0.0.1:${PORT}/" >/dev/null || exit 1
