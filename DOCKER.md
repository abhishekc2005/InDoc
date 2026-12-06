# Docker Guide for InDoc

Run the entire **InDoc** AI-powered PDF summarization SaaS in an isolated, reproducible production or development container using Docker and Docker Compose—without installing Node.js or npm on your host machine.

---

## Architecture Overview

- **Multi-stage production `Dockerfile`** (`node:22-alpine`):
  1. **`deps`**: Installs exact dependencies reproducibly with `npm ci`.
  2. **`builder`**: Builds Next.js 15 with `output: "standalone"` using only `NEXT_PUBLIC_*` build arguments (never server secrets).
  3. **`runner`**: Minimal runtime running as non-root user `nextjs` (`UID 1001`) on port `3000`, serving `.next/standalone/server.js`, `.next/static`, and `public/`.
- **External Services**: Connects securely at runtime to Neon PostgreSQL (`?sslmode=require`), Clerk, UploadThing, OpenAI, Google Gemini, and Stripe.
- **Health Check**: Probes `GET /api/health` every 30s (`start_period: 25s`).

---

## 1. Prerequisites

- **Windows / macOS**: Install [Docker Desktop](https://www.docker.com/products/docker-desktop/) and ensure it is **running** before executing commands.
- **Linux**: Install Docker Engine and the Docker Compose v2 plugin (`docker compose version`).

Verify installation:

```powershell
docker --version
docker compose version
```

---

## 2. Configure Environment Variables (`.env`)

1. Copy `.env.example` to `.env` in the project root:

   **Windows PowerShell:**
   ```powershell
   Copy-Item .env.example .env
   ```

   **Linux / macOS:**
   ```bash
   cp .env.example .env
   ```

2. Open `.env` and replace the placeholder values with your real credentials (Clerk, Neon `DATABASE_URL`, UploadThing `UPLOADTHING_TOKEN`, OpenAI, Gemini, Stripe).

### Build-Time vs. Runtime Variables (Important)

- **Build-Time (`NEXT_PUBLIC_*`)**: Next.js embeds `NEXT_PUBLIC_*` variables into the client JavaScript bundle during `docker compose build`.
  - If you change `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `NEXT_PUBLIC_APP_URL`, or any `NEXT_PUBLIC_*` variable, you **must rebuild** (`docker compose up -d --build`).
- **Runtime Secrets (`CLERK_SECRET_KEY`, `DATABASE_URL`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `OPENAI_API_KEY`, `GEMINI_API_KEY`, `UPLOADTHING_TOKEN`)**:
  - Injected securely at container startup via `env_file: .env` in `docker-compose.yml`.
  - **Never baked into the Docker image** (`.dockerignore` blocks `.env*`, and the Dockerfile removes any `.env*` files from the runtime stage).
  - Changing a server secret only requires restarting the container (`docker compose up -d --force-recreate`).

---

## 3. Build the Production Docker Image

```powershell
docker compose build
```

---

## 4. Start InDoc (Production Mode)

```powershell
docker compose up -d
```

Or build and start in one command:

```powershell
docker compose up -d --build
```

---

## 5. Access InDoc in Your Browser

Open:

- App: [http://localhost:3000](http://localhost:3000)
- Health Endpoint: [http://localhost:3000/api/health](http://localhost:3000/api/health)

If port `3000` is already in use on your machine, override `PORT` when starting:

**Windows PowerShell:**
```powershell
$env:PORT="3001"; docker compose up -d
```

**Linux / macOS:**
```bash
PORT=3001 docker compose up -d
```

---

## 6. View Container Status & Health

```powershell
docker compose ps
```

Verify the `STATUS` column reports `Up ... (healthy)`.

---

## 7. View Application Logs

Follow live logs for the `app` service:

```powershell
docker compose logs -f app
```

View only the last 100 lines:

```powershell
docker compose logs --tail=100 app
```

---

## 8. Stop Containers

```powershell
docker compose stop
```

Or stop and remove the container and network:

```powershell
docker compose down
```

---

## 9. Restart Containers

```powershell
docker compose restart app
```

To reload updated runtime-only variables in `.env` without rebuilding:

```powershell
docker compose up -d --force-recreate
```

---

## 10. Rebuild After Code Changes

Whenever you pull new code or change `NEXT_PUBLIC_*` variables:

```powershell
docker compose up -d --build
```

---

## 11. Development Workflow (Hot Reload)

To run InDoc inside Docker with live file-watching and hot reload (using `Dockerfile.dev` and `docker-compose.dev.yml`):

```powershell
docker compose -f docker-compose.dev.yml up --build
```

Stop the dev container:

```powershell
docker compose -f docker-compose.dev.yml down
```

> **Note:** Do not run `docker-compose.yml` (production) and `docker-compose.dev.yml` (development) on port `3000` at the same time.

---

## 12. Remove Containers & Images Safely

Understand the difference between these commands before running them:

- **`docker compose down`** *(Safe)*: Stops and removes the running containers and Compose network. Does **not** delete your `.env`, external Neon database data, or built images.
- **`docker compose down -v`** *(Destructive to local Docker volumes)*: Stops/removes containers, networks, **and** any anonymous/named Docker volumes attached to the stack (e.g., dev `node_modules` / `.next` cache volumes in `docker-compose.dev.yml`).
- **`docker compose build --no-cache`** *(Clean full rebuild)*: Rebuilds every image layer from scratch without Docker's build cache. Use when dependencies or system packages change unexpectedly.

> **Warning:** Never run `docker system prune -a --volumes` unless you intend to delete all unused Docker images, build caches, and local volumes across every project on your machine.

To remove only the InDoc production image:

```powershell
docker compose down --rmi local
```

---

## 13. Stripe Webhooks with Local Docker

Stripe **cannot** send webhooks directly to `http://localhost:3000/api/payments`.

To receive real Stripe webhook events while running InDoc locally in Docker:

1. Install and log into the [Stripe CLI](https://stripe.com/docs/stripe-cli).
2. Forward Stripe events to your running container:
   ```powershell
   stripe listen --forward-to localhost:3000/api/payments
   ```
3. Copy the temporary `whsec_...` signing secret printed by `stripe listen` into `STRIPE_WEBHOOK_SECRET` in `.env`, then recreate the container:
   ```powershell
   docker compose up -d --force-recreate
   ```

*(InDoc also syncs active subscriptions directly from Stripe by email on login/dashboard load as a fallback.)*

---

## 14. Troubleshooting

| Issue | Likely Cause | Fix |
|---|---|---|
| `failed to connect to the docker API ... dockerDesktopLinuxEngine` | Docker Desktop is not running | Launch **Docker Desktop**, wait until Engine says *Running*, and retry. |
| Port `3000` already allocated | Another dev server or container uses port `3000` | Stop the other process or run with `PORT=3001`. |
| `Clerk: Failed to load Clerk` or blank `/sign-in` | `pk_live_...` keys used on `localhost` or `*.vercel.app` without DNS | Use `pk_test_...` / `sk_test_...` in `.env` for local testing, rebuild with `--build`. |
| `/api/health` returns `503 degraded` | Missing `DATABASE_URL`, `CLERK_SECRET_KEY`, or `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Verify all required keys are populated in `.env` and recreate the container. |
| `ENOTFOUND` / DB timeout inside container | Local router/DNS blocking Neon or no internet | `lib/db.ts` automatically falls back to Google/Cloudflare IPv4 DNS; verify host internet connectivity and Docker DNS settings. |

---

## 15. Deploying the Docker Image to Cloud Hosting

You can deploy the built `Dockerfile` to **Render**, **Railway**, **Fly.io**, **AWS ECS / App Runner**, **Google Cloud Run**, or a **VPS**:

1. Ensure the platform listens on port **`3000`** (`PORT=3000`).
2. Configure **build arguments** for all `NEXT_PUBLIC_*` variables (`NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `NEXT_PUBLIC_APP_URL`, etc.).
3. Configure **runtime environment variables / secrets** for `CLERK_SECRET_KEY`, `DATABASE_URL`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `UPLOADTHING_TOKEN`, `OPENAI_API_KEY`, and `GEMINI_API_KEY`.
4. Point the platform's health check path to **`/api/health`**.
5. Update your Stripe Webhook endpoint URL to `https://your-domain.com/api/payments` and update Clerk's allowed domain/redirect URLs.
