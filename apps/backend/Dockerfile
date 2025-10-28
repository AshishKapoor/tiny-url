# syntax=docker/dockerfile:1

FROM node:20-alpine AS base
WORKDIR /app
RUN corepack enable

FROM base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/backend/package.json apps/backend/
RUN pnpm install --frozen-lockfile --filter backend... --ignore-scripts

FROM deps AS build
COPY tsconfig.base.json ./
COPY tsconfig.json ./
COPY apps/backend/tsconfig.json apps/backend/
COPY apps/backend/tsconfig.build.json apps/backend/
COPY apps/backend/src apps/backend/src
RUN pnpm --filter backend build

FROM base AS runtime
ENV NODE_ENV=production
ENV PORT=3000
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY tsconfig.base.json ./
COPY tsconfig.json ./
COPY apps/backend/package.json apps/backend/
COPY --from=build /app/apps/backend/dist apps/backend/dist
RUN pnpm install --frozen-lockfile --filter backend... --prod --ignore-scripts
EXPOSE 3000
CMD ["node", "apps/backend/dist/index.js"]
