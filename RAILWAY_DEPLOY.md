# Railway deploy checklist

This repo should be deployed as a Railway monorepo with separate services.
Use the `hieu-dev` branch after the deployment prep commit is pushed.

## Services

Create one Railway project with these services:

1. PostgreSQL database service.
2. `backend-api` from this GitHub repo.
3. `frontend-web` from this GitHub repo.
4. Optional: `ai-service` from this GitHub repo for the FastAPI AI endpoints.

## Backend API service

Settings:

- Root Directory: `/backend`
- Build Command: `npm ci && npm run build`
- Start Command: `npm run start:prod`
- Healthcheck Path: `/api/health`

Required variables:

```env
NODE_ENV=production
JWT_SECRET=<strong-random-secret>
JWT_EXPIRES_IN=7d
CORS_ORIGINS=https://<frontend-web-domain>

DB_HOST=${{Postgres.PGHOST}}
DB_PORT=${{Postgres.PGPORT}}
DB_USERNAME=${{Postgres.PGUSER}}
DB_PASSWORD=${{Postgres.PGPASSWORD}}
DB_DATABASE=${{Postgres.PGDATABASE}}

AI_SERVICE_URL=https://<ai-service-domain-or-private-url>
SMTP_HOST=
SMTP_PORT=
SMTP_USER=
SMTP_PASS=
SMTP_FROM=noreply@reviewai.local
```

Notes:

- Do not set `PORT`; Railway injects it automatically.
- `CORS_ORIGINS` is required in production.
- `JWT_SECRET` is required in production.

## Frontend web service

Settings:

- Root Directory: `/frontend`
- Builder: Dockerfile; Railway should auto-detect `/frontend/Dockerfile`
- Dockerfile Path: leave blank
- Build Command: leave blank
- Start Command: leave blank; the Dockerfile runs `npm run start:railway`
- Healthcheck Path: `/`

Required variables:

```env
NODE_ENV=production
BACKEND_API_URL=https://<backend-api-domain>
BACKEND_DEMO_HOTEL_ID=<seeded-hotel-id>
BACKEND_ADMIN_EMAIL=<demo-admin-email>
BACKEND_ADMIN_PASSWORD=<demo-admin-password>
BACKEND_API_TIMEOUT_MS=8000
NEXT_PUBLIC_APP_URL=https://<frontend-web-domain>
```

## Optional FastAPI AI service

Use this only if the full AI flow is required.

Settings:

- Root Directory: `/`
- Builder: Dockerfile
- Start Command: leave blank if Railway uses the Dockerfile command, or use:
  `uvicorn src.main:app --host 0.0.0.0 --port $PORT`
- Healthcheck Path: `/health`

Required variables:

```env
APP_ENV=production
CORS_ORIGINS=https://<frontend-web-domain>,https://<backend-api-domain>
DATABASE_URL=${{Postgres.DATABASE_URL}}
OPENAI_API_KEY=<secret>
AI_LOG_SERVER=https://ai-logs.note.transformerlabs.ai/api/ingest
AI_LOG_API_KEY=<secret-if-used>
AI_LOG_DIR=.ai-log
```

## Database bootstrap

After PostgreSQL is provisioned:

1. Apply schema from `01_schema_postgresql.sql` and any SQL files under `backend/sql` that are needed for the demo.
2. From the backend service shell, run once:

```bash
npm run seed:demo
```

Do not put seed commands in the regular deploy/start command.

## Post-deploy smoke test

Check these URLs after Railway deploys:

1. `https://<backend-api-domain>/api/health` returns 200.
2. `https://<ai-service-domain>/health` returns 200 if AI service is deployed.
3. `https://<frontend-web-domain>/` loads.
4. Login/register pages load and validation works.
5. `GET https://<backend-api-domain>/api/auth/me` without a token returns 401 or 403.
6. Railway logs do not show missing `JWT_SECRET`, missing `CORS_ORIGINS`, DB connection errors, or AI service 503 errors.
