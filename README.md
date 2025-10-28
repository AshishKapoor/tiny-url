# tiny-url

Modern tiny URL platform with an Express backend and a Vite + React frontend, wired together via pnpm workspaces and packaged for container deployments.

## Features

- **URL shortening API**: TypeScript Express service with validation, rate limiting, in-memory storage, health checks, and structured logging via Pino.
- **Analytics**: React Query-powered frontend surfaces click counts, last access time, and short code metadata with live polling.
- **Frontend experience**: Vite + React 19, Tailwind, and shadcn/ui components for a responsive, accessible UI.
- **Reusable hooks and services**: Custom hooks encapsulate API mutations, stats polling, and clipboard interactions.
- **Docker-ready**: Multi-stage Dockerfiles for backend (Node runtime) and frontend (nginx static host) plus docker-compose wiring both services.
- **Environment safety**: Zod-based config validation on the backend and typed fetch wrapper on the frontend.

## Monorepo structure

```
.
├── apps
│   ├── backend        # Express API / redirect service
│   └── frontend       # Vite + React single-page app
├── docker-compose.yml # Local/production multi-service stack
├── pnpm-workspace.yaml
├── package.json       # Root scripts for each workspace
└── tsconfig.base.json # Shared TypeScript compiler settings
```

## Getting started

### Prerequisites

- Node.js 20+
- pnpm 9+ (corepack is enabled inside the repo)

### Install dependencies

```sh
pnpm install
```

### Backend

```sh
pnpm dev:backend        # Start API with ts-node-dev
pnpm build:backend      # Compile TypeScript to dist/
pnpm start:backend      # Run compiled output
pnpm test:backend       # Run Jest suite
```

Environment variables (load via `.env` in `apps/backend` or process env):

| Variable                  | Default                              | Description                   |
| ------------------------- | ------------------------------------ | ----------------------------- |
| `NODE_ENV`                | `development`                        | Runtime environment           |
| `PORT`                    | `3001`                               | API port                      |
| `APP_BASE_URL`            | `http://localhost:3001`              | Public base URL for redirects |
| `CORS_ORIGIN`             | `*` (refined via `buildCorsOptions`) | Allowed origins               |
| `BODY_LIMIT`              | `1mb`                                | JSON body size limit          |
| `RATE_LIMIT_WINDOW_MS`    | `60000`                              | Rate limiter window           |
| `RATE_LIMIT_MAX_REQUESTS` | `200`                                | Requests per window           |

### Frontend

```sh
pnpm dev:frontend       # Vite dev server (defaults to port 5173)
pnpm build:frontend     # Type-check + production build
pnpm preview:frontend   # Preview built assets
```

Key frontend env variable (set via `.env` or build arg):

| Variable            | Default               | Description                                                                                                                                                                 |
| ------------------- | --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `VITE_API_BASE_URL` | `/` (same-origin API) | Base URL used by the frontend HTTP client. Set to `http://localhost:3001` when developing against the backend directly, or leave as `/` to rely on the nginx reverse proxy. |

## Docker & deployment

### Build images

```sh
docker compose build
```

This uses:

- `apps/backend/Dockerfile` – multi-stage Node build running `node apps/backend/dist/index.js`
- `apps/frontend/Dockerfile` – builds the Vite app and serves it through nginx (`apps/frontend/docker/nginx.conf` proxies `/api` to the backend service)

### Run locally

```sh
docker compose up
```

- Frontend available at <http://localhost:8081>
- Backend runs on the internal network (`backend:3001`) and exposes health endpoint `/health`

### Production notes

- Update `docker-compose.yml` or deployment manifests with the canonical domain (`https://urls.sannty.in`).
- Ensure TLS termination happens in your ingress/proxy; nginx inside the frontend container expects plain HTTP.
- Configure persistent storage or external database if you replace the in-memory URL repository.

## Testing

Backend tests run via Jest (`pnpm test:backend`). Frontend components rely on React Query and Vite tooling; add vitest/react-testing-library as needed.

## Contributing

1. Fork/clone the repo.
2. Create a feature branch: `git checkout -b feature/my-idea`.
3. Install deps: `pnpm install`.
4. Run linters/tests before submitting PRs: `pnpm --filter backend lint` and `pnpm --filter frontend lint`.
5. Open a PR detailing your changes.

## License

MIT © Ashish Kapoor
