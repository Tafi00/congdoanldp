# syntax=docker/dockerfile:1
# SPA Vite — thay Nixpacks: build rồi phục vụ file tĩnh bằng nginx (mọi đường dẫn lạ trả index.html như trước).
FROM node:22-slim AS build
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@9.15.9 --activate
COPY package.json pnpm-lock.yaml ./
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store pnpm install --frozen-lockfile --store-dir /pnpm/store
COPY . .
ARG NODE_ENV
ARG PORT
ARG VITE_API_URL
RUN pnpm build

FROM nginxinc/nginx-unprivileged:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build --chown=101:101 /app/dist /usr/share/nginx/html
USER 101
EXPOSE 8080
